import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectQueue } from "@nestjs/bull";
import { Queue } from "bull";
import * as crypto from "crypto";
import { prisma } from "@higgs/database";
import { HiggsGateway } from "../gateway/higgs.gateway";

const GITHUB_API_BASE = "https://api.github.com";
const ENCRYPTION_ALGORITHM = "aes-256-gcm";

export interface CommitCadenceMetrics {
  totalCommits: number;
  activeWeeks: number;
  avgCommitsPerWeek: number;
  longestStreak: number;         // consecutive days with commits
  refactorRatio: number;         // commits with "refactor/fix/clean" keywords / total
  commitMessageQuality: number;  // avg words in commit messages (proxy for communication clarity)
  ciResponseScore: number;       // how quickly broken things get fixed (estimated from message patterns)
}

@Injectable()
export class GitHubService {
  private readonly logger = new Logger(GitHubService.name);

  constructor(
    private config: ConfigService,
    @InjectQueue("evidence-ingestion") private evidenceQueue: Queue,
    private readonly gateway: HiggsGateway
  ) {}

  // ─── OAuth Authorization URL ──────────────────────────────────────────────

  getAuthorizationUrl(userId: string) {
    const clientId = this.config.get("GITHUB_CLIENT_ID");
    const redirectUri = this.config.get("GITHUB_REDIRECT_URI");
    const state = Buffer.from(JSON.stringify({ userId })).toString("base64");
    const scope = "read:user,repo";

    const url = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&state=${state}`;
    return { url, state };
  }

  // ─── OAuth Callback ───────────────────────────────────────────────────────

  async handleCallback(code: string, state: string) {
    const { userId } = JSON.parse(Buffer.from(state, "base64").toString());

    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: this.config.get("GITHUB_CLIENT_ID"),
        client_secret: this.config.get("GITHUB_CLIENT_SECRET"),
        code,
        redirect_uri: this.config.get("GITHUB_REDIRECT_URI"),
      }),
    });

    const tokenData = await tokenRes.json() as { access_token: string };
    const accessToken = tokenData.access_token;

    const userRes = await fetch(`${GITHUB_API_BASE}/user`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const githubUser = await userRes.json() as { id: number; login: string; avatar_url: string };

    const encryptedToken = this.encryptToken(accessToken);

    await prisma.user.update({
      where: { id: userId },
      data: {
        githubToken: encryptedToken,
        githubUserId: String(githubUser.id),
        githubUsername: githubUser.login,
        githubAvatarUrl: githubUser.avatar_url,
        githubTokenScopes: ["read:user", "repo"],
      },
    });

    await prisma.auditLog.create({
      data: { userId, action: "GITHUB_CONNECTED", metadata: { githubUsername: githubUser.login } },
    });

    return { success: true, username: githubUser.login };
  }

  // ─── Connection Status ────────────────────────────────────────────────────

  async getConnectionStatus(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { githubToken: true, githubUsername: true, githubAvatarUrl: true, githubLastSyncedAt: true },
    });

    if (!user) throw new NotFoundException("User not found");

    return {
      connected: !!user.githubToken,
      username: user.githubUsername,
      avatarUrl: user.githubAvatarUrl,
      lastSyncedAt: user.githubLastSyncedAt,
    };
  }

  // ─── List Repos ───────────────────────────────────────────────────────────

  async listRepos(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { githubToken: true },
    });

    if (!user?.githubToken) return { repos: [] };

    const token = this.decryptToken(user.githubToken);
    const response = await fetch(`${GITHUB_API_BASE}/user/repos?sort=updated&per_page=50`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const repos = await response.json() as Array<Record<string, unknown>>;
    return {
      repos: repos.map((r) => ({
        id: r.id,
        name: r.name,
        fullName: r.full_name,
        description: r.description,
        language: r.language,
        stargazersCount: r.stargazers_count,
        isPrivate: r.private,
        updatedAt: r.updated_at,
        htmlUrl: r.html_url,
      })),
    };
  }

  // ─── Trigger Sync (with per-repo streaming + commit cadence) ─────────────

  async triggerSync(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { githubToken: true },
    });

    if (!user?.githubToken) {
      return { queued: false, reason: "GitHub not connected" };
    }

    const token = this.decryptToken(user.githubToken);
    const { repos } = await this.listRepos(userId);

    // Create a single EvidenceRecord for the whole GitHub sync
    const record = await prisma.evidenceRecord.create({
      data: { userId, sourceType: "GITHUB", status: "PENDING" },
    });

    let processedCount = 0;

    // Stream progress events per-repo (§6: Live GitHub Sync View)
    for (const repo of repos.slice(0, 20)) { // cap at 20 repos for performance
      const repoName = String(repo.name);
      const progress = Math.round((processedCount / Math.min(repos.length, 20)) * 100);

      // Emit live progress to user's WebSocket
      this.gateway.emitToUser(userId, {
        type: "GITHUB_SYNC_PROGRESS",
        repoName,
        progress,
        message: `Analysing ${repoName}...`,
      });

      processedCount++;
    }

    // Fetch commit history for cadence analysis (§2.2)
    let cadenceMetrics: CommitCadenceMetrics | null = null;
    try {
      cadenceMetrics = await this.fetchCommitCadence(token);
    } catch (err) {
      this.logger.warn("Commit cadence fetch failed (non-fatal):", err);
    }

    // Enqueue the main processing job with repo + cadence metadata
    const job = await this.evidenceQueue.add(
      "process-evidence",
      {
        userId,
        evidenceRecordId: record.id,
        sourceType: "GITHUB",
        metadata: {
          repos,
          cadenceMetrics,
          syncedAt: new Date().toISOString(),
        },
      },
      {
        attempts: 3,
        backoff: { type: "exponential", delay: 2000 },
        removeOnComplete: 50,
        removeOnFail: 100,
      }
    );

    await prisma.evidenceRecord.update({
      where: { id: record.id },
      data: { jobId: job.id?.toString() },
    });

    await prisma.user.update({
      where: { id: userId },
      data: { githubLastSyncedAt: new Date() },
    });

    // Final 100% progress event
    this.gateway.emitToUser(userId, {
      type: "GITHUB_SYNC_PROGRESS",
      repoName: "all",
      progress: 100,
      message: `Queued ${repos.length} repositories for AI analysis`,
    });

    return { queued: true, jobId: job.id, repoCount: repos.length };
  }

  // ─── Fetch Commit Cadence Metrics (§2.2) ─────────────────────────────────

  private async fetchCommitCadence(token: string): Promise<CommitCadenceMetrics> {
    // Fetch commit activity from the GitHub Stats API (all repos combined)
    const statsRes = await fetch(`${GITHUB_API_BASE}/user/repos?sort=pushed&per_page=10`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const topRepos = await statsRes.json() as Array<{ full_name: string }>;

    const allCommitMessages: string[] = [];
    let totalCommits = 0;
    const weekActivity: number[] = [];

    for (const repo of topRepos.slice(0, 5)) {
      try {
        const commitsRes = await fetch(
          `${GITHUB_API_BASE}/repos/${repo.full_name}/commits?per_page=100`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!commitsRes.ok) continue;
        const commits = await commitsRes.json() as Array<{
          commit: { message: string; author: { date: string } };
        }>;

        allCommitMessages.push(...commits.map((c) => c.commit.message));
        totalCommits += commits.length;

        // Build week-level activity map
        commits.forEach((c) => {
          const week = Math.floor(
            (Date.now() - new Date(c.commit.author.date).getTime()) / (7 * 24 * 3600 * 1000)
          );
          weekActivity[week] = (weekActivity[week] ?? 0) + 1;
        });
      } catch {
        // Skip repos that fail
      }
    }

    const activeWeeks = weekActivity.filter(Boolean).length;
    const avgCommitsPerWeek = activeWeeks > 0 ? totalCommits / activeWeeks : 0;

    // Refactor ratio — commit messages with fix/refactor/clean/improve keywords
    const refactorKeywords = /\b(fix|refactor|clean|improve|update|hotfix|patch)\b/i;
    const refactorCount = allCommitMessages.filter((m) => refactorKeywords.test(m)).length;
    const refactorRatio = allCommitMessages.length > 0
      ? refactorCount / allCommitMessages.length
      : 0;

    // Commit message quality — avg word count (proxy for communication clarity)
    const avgWords = allCommitMessages.length > 0
      ? allCommitMessages.reduce((acc, m) => acc + m.split(/\s+/).length, 0) / allCommitMessages.length
      : 0;
    const commitMessageQuality = Math.min(avgWords / 10, 1.0); // normalize to 0-1, cap at 10 words

    // Consecutive-day streak (simplified: weeks with any activity)
    let longestStreak = 0;
    let currentStreak = 0;
    for (const w of weekActivity) {
      if (w > 0) {
        currentStreak++;
        longestStreak = Math.max(longestStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }

    return {
      totalCommits,
      activeWeeks,
      avgCommitsPerWeek: Math.round(avgCommitsPerWeek * 10) / 10,
      longestStreak,
      refactorRatio: Math.round(refactorRatio * 100) / 100,
      commitMessageQuality: Math.round(commitMessageQuality * 100) / 100,
      ciResponseScore: Math.min(refactorRatio * 1.5, 1.0), // proxy
    };
  }

  // ─── Disconnect ───────────────────────────────────────────────────────────

  async disconnect(userId: string) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        githubToken: null,
        githubUserId: null,
        githubUsername: null,
        githubAvatarUrl: null,
        githubTokenScopes: [],
        githubLastSyncedAt: null,
      },
    });

    await prisma.auditLog.create({
      data: { userId, action: "GITHUB_DISCONNECTED", metadata: {} },
    });

    // Graph nodes are preserved — evidence provenance is permanent (§9)
    return { success: true, message: "GitHub disconnected. Prior evidence preserved in graph." };
  }

  // ─── Token Encryption Helpers (AES-256-GCM) ───────────────────────────────

  private encryptToken(token: string): string {
    const key = Buffer.from(
      this.config.get("TOKEN_ENCRYPTION_KEY") ?? "0".repeat(64),
      "hex"
    );
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv);
    const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`;
  }

  private decryptToken(encryptedToken: string): string {
    const key = Buffer.from(
      this.config.get("TOKEN_ENCRYPTION_KEY") ?? "0".repeat(64),
      "hex"
    );
    const [ivHex, authTagHex, encryptedHex] = encryptedToken.split(":");
    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");
    const encrypted = Buffer.from(encryptedHex, "hex");
    const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    return decipher.update(encrypted) + decipher.final("utf8");
  }

  // Expose decryptToken for AI client use
  decryptUserToken(encryptedToken: string): string {
    return this.decryptToken(encryptedToken);
  }
}
