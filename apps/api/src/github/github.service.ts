import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectQueue } from "@nestjs/bull";
import { Queue } from "bull";
import * as crypto from "crypto";
import { prisma } from "@helix/database";

const GITHUB_API_BASE = "https://api.github.com";
const ENCRYPTION_ALGORITHM = "aes-256-gcm";

@Injectable()
export class GitHubService {
  private readonly logger = new Logger(GitHubService.name);

  constructor(
    private config: ConfigService,
    @InjectQueue("evidence-ingestion") private evidenceQueue: Queue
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

    // Exchange code for token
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

    // Fetch GitHub user info
    const userRes = await fetch(`${GITHUB_API_BASE}/user`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const githubUser = await userRes.json() as { id: number; login: string; avatar_url: string };

    // Encrypt token at rest — AES-256-GCM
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

  // ─── Trigger Sync ─────────────────────────────────────────────────────────

  async triggerSync(userId: string) {
    const { repos } = await this.listRepos(userId);

    const record = await prisma.evidenceRecord.create({
      data: { userId, sourceType: "GITHUB", status: "PENDING" },
    });

    const job = await this.evidenceQueue.add("process-evidence", {
      userId,
      evidenceRecordId: record.id,
      sourceType: "GITHUB",
      metadata: { repos },
    });

    await prisma.user.update({
      where: { id: userId },
      data: { githubLastSyncedAt: new Date() },
    });

    return { queued: true, jobId: job.id, repoCount: repos.length };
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

    // NOTE: Graph nodes from prior GitHub evidence are retained per the spec —
    // evidence provenance is permanent. Only future syncs are halted.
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
}
