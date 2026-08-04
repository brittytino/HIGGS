import { Injectable, NotFoundException, Logger } from "@nestjs/common";
import { prisma } from "@higgs/database";
import { computeBenchmarkGaps } from "@higgs/graph";
import { AiClientService } from "../ai-client/ai-client.service";

export interface BenchmarkGapResult {
  competencyName: string;
  currentScore: number;
  targetScore: number;
  gapScore: number;
  weight: number;
}

export interface BenchmarkComparisonResult {
  userId: string;
  role: string;
  roleCategory: string;
  overallFitScore: number;
  gaps: BenchmarkGapResult[];
  benchmarkVersion: number;
  comparedAt: Date;
  narrative: string | null;
  recommendations?: Record<string, unknown> | null;
}


@Injectable()
export class BenchmarkService {
  private readonly logger = new Logger(BenchmarkService.name);

  constructor(private readonly aiClient: AiClientService) {}

  // ─── List available roles ─────────────────────────────────────────────────

  async listRoles() {
    const benchmarks = await prisma.industryBenchmark.findMany({
      select: {
        id: true,
        roleName: true,
        roleCategory: true,
        version: true,
        participantCount: true,
        benchmarkUpdatedAt: true,
      },
      orderBy: { roleName: "asc" },
    });

    return { roles: benchmarks };
  }

  // ─── Compare user genome vs a role benchmark ──────────────────────────────

  async compareUserToRole(
    userId: string,
    roleCategory: string
  ): Promise<BenchmarkComparisonResult> {
    // 1. Fetch the benchmark definition
    const benchmark = await prisma.industryBenchmark.findFirst({
      where: { roleCategory },
      orderBy: { version: "desc" }, // latest version
    });

    if (!benchmark) {
      throw new NotFoundException(
        `No benchmark found for role category: ${roleCategory}`
      );
    }

    const weightedTargets = benchmark.weightedTargets as Array<{
      competencyName: string;
      targetScore: number;
      weight: number;
    }>;

    // 2. Compute gap scores from Neo4j
    const gaps = await computeBenchmarkGaps({
      userId,
      benchmarkTargets: weightedTargets,
    });

    // 3. Build enriched gap results with weights
    const enrichedGaps: BenchmarkGapResult[] = gaps.map((gap) => {
      const target = weightedTargets.find(
        (t) => t.competencyName === gap.competencyName
      );
      return {
        ...gap,
        weight: target?.weight ?? 0,
      };
    });

    // 4. Compute weighted overall fit score (0–100)
    //    overallFitScore = sum(weight × clamp(currentScore / targetScore, 0, 1)) × 100
    const overallFitScore = Math.round(
      enrichedGaps.reduce((acc, gap) => {
        if (gap.targetScore === 0) return acc;
        const fitRatio = Math.min(gap.currentScore / gap.targetScore, 1.0);
        return acc + gap.weight * fitRatio;
      }, 0) * 100
    );

    // 5. Request narrative & Gemini recommendations from AI service (Layer 3 — Gemini API)
    let narrative: string | null = null;
    let recommendations: Record<string, unknown> | null = null;

    try {
      const genome = await this.aiClient.getGenome(userId);

      // Fetch user's completed evidence records to collect OCR details for Gemini prompt
      const evidenceRecords = await prisma.evidenceRecord.findMany({
        where: { userId, status: "COMPLETED" },
        select: { sourceType: true, metadata: true },
        take: 10,
        orderBy: { createdAt: "desc" },
      });

      const ocrDetails: string[] = [];
      for (const ev of evidenceRecords) {
        const meta = (ev.metadata as Record<string, unknown>) || {};
        const preview = meta.preview_text || meta.text_content || meta.certName || meta.role;
        if (preview) {
          ocrDetails.push(`[Source: ${ev.sourceType}] ${String(preview).slice(0, 400)}`);
        } else if (meta.skills && Array.isArray(meta.skills)) {
          const names = meta.skills.map((s: any) => s.skillName).filter(Boolean).join(", ");
          if (names) {
            ocrDetails.push(`[Source: ${ev.sourceType} Skills] ${names}`);
          }
        }
      }

      const recResult = await this.aiClient.generateRecommendations({
        userId,
        roleCategory,
        ocr_details: ocrDetails,
        gaps: enrichedGaps,
        genome: genome ?? undefined,
      });

      recommendations = recResult.recommendations ?? null;

      // Also get narrative if available
      if (genome) {
        const response = await fetch(
          `${(this.aiClient as any).aiServiceUrl}/api/v1/narration/benchmark`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userId,
              roleCategory,
              overallFitScore,
              gaps: enrichedGaps,
              genome,
            }),
          }
        );
        if (response.ok) {
          const data = (await response.json()) as { narrative: string };
          narrative = data.narrative ?? null;
        }
      }
    } catch (err) {
      this.logger.warn("Narration/recommendation service error, proceeding with defaults:", err);
    }

    return {
      userId,
      role: benchmark.roleName,
      roleCategory: benchmark.roleCategory,
      overallFitScore,
      gaps: enrichedGaps.sort((a, b) => a.gapScore - b.gapScore), // worst gaps first
      benchmarkVersion: benchmark.version,
      comparedAt: new Date(),
      narrative,
      recommendations,
    };

  }

  // ─── Benchmark Recalculation from Real User Data (§5) ─────────────────────

  /**
   * Recomputes benchmark weighted targets from aggregate competency scores
   * across all users with COMPLETED evidence for a given role category.
   *
   * This is the "dynamic benchmark" engine — as more users contribute evidence,
   * the benchmark shifts to reflect what high performers actually demonstrate.
   * Version is bumped on each recalculation.
   */
  async recalculateBenchmark(roleCategory: string): Promise<{
    roleCategory: string;
    newVersion: number;
    participantCount: number;
    updatedTargets: Array<{ competencyName: string; targetScore: number; weight: number }>;
  }> {
    const existing = await prisma.industryBenchmark.findFirst({
      where: { roleCategory },
      orderBy: { version: "desc" },
    });

    if (!existing) throw new NotFoundException(`No benchmark found for: ${roleCategory}`);

    // Find users who have submitted evidence (proxy for role alignment)
    // In production, this would filter users who have explicitly tagged their profile
    // with the target role. For hackathon: use all users with COMPLETED evidence.
    const usersWithEvidence = await prisma.evidenceRecord.findMany({
      where: { status: "COMPLETED" },
      distinct: ["userId"],
      select: { userId: true },
    });

    const userIds = usersWithEvidence.map((u: { userId: string }) => u.userId);

    if (userIds.length < 3) {
      // Not enough data to recompute — keep existing benchmark
      return {
        roleCategory,
        newVersion: existing.version,
        participantCount: userIds.length,
        updatedTargets: existing.weightedTargets as Array<{ competencyName: string; targetScore: number; weight: number }>,
      };
    }

    // Collect competency scores from Neo4j for all users
    const { computeBenchmarkGaps } = await import("@higgs/graph");
    const existingTargets = existing.weightedTargets as Array<{
      competencyName: string;
      targetScore: number;
      weight: number;
    }>;

    // Aggregate scores per competency
    const competencyAccumulators: Record<string, { total: number; count: number }> = {};
    existingTargets.forEach((t) => {
      competencyAccumulators[t.competencyName] = { total: 0, count: 0 };
    });

    for (const userId of userIds.slice(0, 100)) { // cap at 100 for performance
      try {
        const gaps = await computeBenchmarkGaps({ userId, benchmarkTargets: existingTargets });
        for (const gap of gaps) {
          if (gap.currentScore > 0) {
            competencyAccumulators[gap.competencyName].total += gap.currentScore;
            competencyAccumulators[gap.competencyName].count++;
          }
        }
      } catch {
        // Skip users whose graphs aren't populated yet
      }
    }

    // New targets = 85th percentile of aggregate scores (aspirational, not average)
    // Proxy: avg * 1.15, capped at 95
    const newTargets = existingTargets.map((t) => {
      const acc = competencyAccumulators[t.competencyName];
      if (acc.count < 3) return t; // not enough data, keep existing

      const avg = acc.total / acc.count;
      const newTarget = Math.min(Math.round(avg * 1.15), 95);

      return { ...t, targetScore: newTarget };
    });

    const newVersion = existing.version + 1;

    // Persist new version
    await prisma.industryBenchmark.create({
      data: {
        roleName: existing.roleName,
        roleCategory: existing.roleCategory,
        version: newVersion,
        weightedTargets: newTargets,
        participantCount: userIds.length,
        benchmarkUpdatedAt: new Date(),
      },
    });

    this.logger.log(
      `Benchmark recalculated: ${roleCategory} → v${newVersion} (${userIds.length} participants)`
    );

    return {
      roleCategory,
      newVersion,
      participantCount: userIds.length,
      updatedTargets: newTargets,
    };
  }
}
