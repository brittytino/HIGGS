import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { prisma } from "@higgs/database";
import {
  getCapabilityGenome,
  getPersonEvidenceGraph,
  getEvidenceForUser,
  getEvidenceTimeline,
  getEvidenceAsOf,
  getCompetencySnapshotAsOf,
} from "@higgs/graph";
import { AiClientService } from "../ai-client/ai-client.service";

@Injectable()
export class GenomeService {
  private readonly logger = new Logger(GenomeService.name);

  constructor(private readonly aiClient: AiClientService) {}

  // ─── Get capability genome for the authenticated user ─────────────────────

  async getGenome(userId: string) {
    // 1. Try AI service first (it has the latest GNN-computed scores)
    const aiGenome = await this.aiClient.getGenome(userId);

    // 2. Always read the Neo4j graph for evidence provenance
    const [competencies, evidenceGraph] = await Promise.all([
      getCapabilityGenome(userId),
      getPersonEvidenceGraph(userId),
    ]);

    // 3. Count evidence records from Postgres for accurate status
    const evidenceStats = await prisma.evidenceRecord.groupBy({
      by: ["sourceType", "status"],
      where: { userId },
      _count: true,
    });

    const totalEvidence = evidenceStats.reduce((acc: number, s: { _count: number }) => acc + s._count, 0);
    const completedEvidence = evidenceStats
      .filter((s: { status: string; _count: number }) => s.status === "COMPLETED")
      .reduce((acc: number, s: { _count: number }) => acc + s._count, 0);

    // 4. Merge: AI genome scores take precedence if available, fall back to Neo4j
    const mergedCompetencies = aiGenome?.competencies ?? competencies.map((c) => ({
      competencyName: c.competency.competencyName,
      gnnScore: c.competency.gnnScore,
      confidenceInterval: c.competency.confidenceInterval,
      version: c.competency.version,
      skillCount: c.skillCount,
      evidenceCount: c.evidenceCount,
    }));

    // 5. Compute overall confidence from competency scores
    const overallConfidence =
      mergedCompetencies.length > 0
        ? mergedCompetencies.reduce(
            (acc: number, c: { gnnScore: number; confidenceInterval?: number }) =>
              acc + (c.confidenceInterval ?? c.gnnScore / 100),
            0
          ) / mergedCompetencies.length
        : 0;

    return {
      userId,
      version: aiGenome?.version ?? Date.now(),
      computedAt: aiGenome?.computedAt ?? new Date(),
      competencies: mergedCompetencies,
      evidenceCount: totalEvidence,
      completedEvidenceCount: completedEvidence,
      overallConfidence: Math.round(overallConfidence * 100) / 100,
      graph: evidenceGraph, // raw subgraph for the D3 visualization
    };
  }

  // ─── Get full evidence subgraph (for provenance drill-down) ──────────────

  async getEvidenceSubgraph(userId: string) {
    const [evidenceGraph, evidenceNodes] = await Promise.all([
      getPersonEvidenceGraph(userId),
      getEvidenceForUser(userId),
    ]);

    const evidenceRecords = await prisma.evidenceRecord.findMany({
      where: { userId },
      select: {
        id: true,
        sourceType: true,
        status: true,
        cloudinaryUrl: true,
        createdAt: true,
        graphNodeId: true,
      },
    });

    // Enrich evidence nodes with Postgres metadata
    const enrichedNodes = evidenceNodes.map((node) => {
      const record = evidenceRecords.find((r: { graphNodeId: string | null }) => r.graphNodeId === node.id);
      return { ...node, record };
    });

    return {
      graph: evidenceGraph,
      nodes: enrichedNodes,
    };
  }

  // ─── Admin: get genome for any user (company/institution mode) ────────────

  async getGenomeForUser(requesterId: string, targetUserId: string) {
    // Verify the requester has appropriate access
    const requester = await prisma.user.findUnique({
      where: { id: requesterId },
      select: { mode: true, orgId: true },
    });

    if (!requester) throw new NotFoundException("Requester not found");
    if (requester.mode === "STUDENT") {
      throw new NotFoundException("Access denied");
    }

    return this.getGenome(targetUserId);
  }

  // ─── Evidence Timeline ────────────────────────────────────────────────────

  async getTimeline(userId: string) {
    const timeline = await getEvidenceTimeline(userId);
    return { userId, events: timeline };
  }

  // ─── Genome Snapshot (time-travel) ────────────────────────────────────────

  async getSnapshot(userId: string, asOf: Date) {
    const [evidenceNodes, competencySnapshot] = await Promise.all([
      getEvidenceAsOf(userId, asOf),
      getCompetencySnapshotAsOf(userId, asOf),
    ]);

    const overallScore =
      competencySnapshot.length > 0
        ? competencySnapshot.reduce((acc, c) => acc + c.gnnScore, 0) / competencySnapshot.length
        : 0;

    return {
      userId,
      asOf: asOf.toISOString(),
      competencies: competencySnapshot,
      evidenceCount: evidenceNodes.length,
      overallScore: Math.round(overallScore * 10) / 10,
      evidence: evidenceNodes,
    };
  }
  // ─── Trigger GNN recompute and return updated genome (Layer 2) ────────────

  async recompute(userId: string) {
    // Fire and wait for GNN recompute — triggerGnnRecompute already handles errors gracefully
    await this.aiClient.triggerGnnRecompute(userId);
    // Return the freshly computed genome so the frontend can update immediately
    return this.getGenome(userId);
  }

  // ─── Get Gemini narration for a single competency node (Layer 3) ─────────

  async getCompetencyNarration(userId: string, competencyName: string) {
    const genome = await this.getGenome(userId);

    // Convert URL slug (e.g. "technical-depth") → canonical name (e.g. "Technical_Depth")
    const normalised = competencyName
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join("_");

    // Locate the matching competency in the genome
    const competency = genome.competencies.find(
      (c: { competencyName: string }) =>
        c?.competencyName?.toLowerCase() === normalised.toLowerCase() ||
        c?.competencyName?.toLowerCase() === competencyName.toLowerCase()
    );

    if (!competency) {
      return {
        competencyName: normalised,
        narration: "No data available for this competency yet.",
        available: false,
      };
    }

    const result = await this.aiClient.narrateCompetency({
      competencyName: competency.competencyName,
      gnnScore: competency.gnnScore,
      confidenceInterval: competency.confidenceInterval ?? 0,
      skillCount: competency.skillCount,
      evidenceCount: competency.evidenceCount,
    });

    return {
      competencyName: competency.competencyName,
      gnnScore: competency.gnnScore,
      confidenceInterval: competency.confidenceInterval,
      narration: result.narration,
      available: result.available,
    };
  }

  // ─── Get Narration (Layer 3 — Gemini explanation of genome) ─────────────

  async getNarration(userId: string) {
    // Fetch latest genome first so Gemini narrates the most current scores

    const genome = await this.getGenome(userId);

    const result = await this.aiClient.narrateGenome(
      userId,
      genome as unknown as Record<string, unknown>,
    );

    return {
      userId,
      narration: result.narration,
      narrationAvailable: result.available,
      genome,
    };
  }
}
