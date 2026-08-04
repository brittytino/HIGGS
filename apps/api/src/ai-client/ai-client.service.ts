import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

export interface ExtractionResult {
  baseConfidence: number;
  extractedFeatures: Record<string, unknown>;
  skills: Array<{
    skillName: string;
    ontologyRef: string;
    category: string;
    demonstratedConfidence: number;
  }>;
}

@Injectable()
export class AiClientService {
  private readonly logger = new Logger(AiClientService.name);
  private readonly aiServiceUrl: string;

  constructor(private config: ConfigService) {
    this.aiServiceUrl =
      this.config.get<string>("AI_SERVICE_URL") ?? "http://localhost:8000";
  }

  // ─── Extract Evidence ─────────────────────────────────────────────────────

  async extractEvidence(params: {
    evidenceRecordId: string;
    sourceType: string;
    cloudinaryId?: string;
    userId: string;
    metadata?: Record<string, unknown>;
  }): Promise<ExtractionResult> {
    try {
      const response = await fetch(`${this.aiServiceUrl}/api/v1/extraction/extract`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        throw new Error(`AI Service extraction failed: ${response.statusText}`);
      }

      return response.json() as Promise<ExtractionResult>;
    } catch (error) {
      this.logger.error("AI extraction failed, using stub result", error);
      // Fallback stub for development — replace with real extraction in Phase 2
      return this.stubExtraction(params.sourceType, params.metadata);
    }
  }

  // ─── Trigger GNN Recompute ────────────────────────────────────────────────

  async triggerGnnRecompute(userId: string): Promise<void> {
    try {
      await fetch(`${this.aiServiceUrl}/api/v1/gnn/recompute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
    } catch (error) {
      this.logger.warn("GNN recompute trigger failed (non-blocking):", error);
    }
  }

  // ─── Get Genome ───────────────────────────────────────────────────────────

  async getGenome(userId: string) {
    try {
      const response = await fetch(
        `${this.aiServiceUrl}/api/v1/gnn/genome/${userId}`
      );
      if (!response.ok) throw new Error("Failed to fetch genome");
      return response.json();
    } catch (error) {
      this.logger.error("Failed to get genome:", error);
      return null;
    }
  }

  // ─── Narrate Genome (Layer 3 — Claude) ───────────────────────────────────

  async narrateGenome(
    userId: string,
    genome?: Record<string, unknown>,
  ): Promise<{ narration: string; available: boolean }> {
    try {
      const response = await fetch(
        `${this.aiServiceUrl}/api/v1/narration/describe`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, genome }),
        },
      );
      if (!response.ok) throw new Error(`Narration failed: ${response.statusText}`);
      return response.json() as Promise<{ narration: string; available: boolean }>;
    } catch (error) {
      this.logger.warn("Genome narration unavailable:", error);
      return {
        narration: "Narration service temporarily unavailable.",
        available: false,
      };
    }
  }

  // ─── Narrate Competency (Layer 3 — Claude) ────────────────────────────────

  async narrateCompetency(competencyData: {
    competencyName: string;
    gnnScore: number;
    confidenceInterval: number;
    skillCount?: number;
    evidenceCount?: number;
    topSkills?: string[];
  }): Promise<{ narration: string; available: boolean }> {
    try {
      const response = await fetch(
        `${this.aiServiceUrl}/api/v1/narration/competency`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(competencyData),
        },
      );
      if (!response.ok) throw new Error(`Competency narration failed: ${response.statusText}`);
      return response.json() as Promise<{ narration: string; available: boolean }>;
    } catch (error) {
      this.logger.warn("Competency narration unavailable:", error);
      return {
        narration: "Narration service temporarily unavailable.",
        available: false,
      };
    }
  }

  // ─── Stub Extraction (Phase 1 Placeholder) ────────────────────────────────

  private stubExtraction(sourceType: string, metadata?: Record<string, unknown>): ExtractionResult {
    // For CERTIFICATION: use the real cert ontology map
    if (sourceType === "CERTIFICATION" && metadata) {
      const { matchCertToOntology, buildCertSkills } = require("../evidence/cert-ontology");
      const certName = String(metadata.original_filename ?? metadata.certName ?? "");
      const match = matchCertToOntology(certName);
      if (match) {
        const verified = Boolean(metadata.verified ?? false);
        return {
          baseConfidence: match.baseConfidence * (verified ? 1.0 : 0.7),
          extractedFeatures: {
            certName,
            verified,
            competencyTargets: match.competencies,
            stub: true,
          },
          skills: buildCertSkills(match, verified),
        };
      }
    }

    // For GITHUB with cadence metrics: map cadence → Execution/Adaptability skills
    if (sourceType === "GITHUB" && metadata?.cadenceMetrics) {
      const cadence = metadata.cadenceMetrics as Record<string, number>;
      return {
        baseConfidence: 0.75,
        extractedFeatures: { cadence, stub: true },
        skills: [
          {
            skillName: "Version Control",
            ontologyRef: "skill:technical:git",
            category: "Technical_Depth",
            demonstratedConfidence: Math.min(0.6 + (cadence.avgCommitsPerWeek ?? 0) * 0.02, 0.95),
          },
          {
            skillName: "Code Review & Refactoring",
            ontologyRef: "skill:execution:code_review",
            category: "Execution_Capability",
            demonstratedConfidence: Math.min(0.5 + (cadence.refactorRatio ?? 0), 0.90),
          },
          {
            skillName: "Consistent Execution",
            ontologyRef: "skill:execution:consistency",
            category: "Execution_Capability",
            demonstratedConfidence: Math.min(0.4 + (cadence.longestStreak ?? 0) * 0.03, 0.92),
          },
          {
            skillName: "Learning & Adaptability",
            ontologyRef: "skill:learning:adaptability",
            category: "Learning_Adaptability",
            demonstratedConfidence: Math.min(0.5 + (cadence.commitMessageQuality ?? 0) * 0.4, 0.85),
          },
        ],
      };
    }

    const stubSkills: Record<string, ExtractionResult["skills"]> = {
      CLOUDINARY_FILE: [
        { skillName: "Resume Writing", ontologyRef: "skill:communication:resume", category: "Communication", demonstratedConfidence: 0.6 },
      ],
      CERTIFICATION: [
        { skillName: "Cloud Computing", ontologyRef: "skill:technical:cloud", category: "Technical_Depth", demonstratedConfidence: 0.85 },
      ],
      GITHUB: [
        { skillName: "Version Control", ontologyRef: "skill:technical:git", category: "Technical_Depth", demonstratedConfidence: 0.9 },
        { skillName: "Code Review", ontologyRef: "skill:execution:code_review", category: "Execution_Capability", demonstratedConfidence: 0.7 },
      ],
      PROJECT_DOC: [
        { skillName: "Technical Writing", ontologyRef: "skill:communication:technical_writing", category: "Communication", demonstratedConfidence: 0.75 },
        { skillName: "Problem Framing", ontologyRef: "skill:problem_solving:framing", category: "Problem_Solving", demonstratedConfidence: 0.65 },
        { skillName: "Business Communication", ontologyRef: "skill:business:communication", category: "Business_Thinking", demonstratedConfidence: 0.60 },
      ],
      EXPERIENCE: [
        { skillName: "Team Collaboration", ontologyRef: "skill:leadership:collaboration", category: "Leadership_Collaboration", demonstratedConfidence: 0.5 },
      ],
      SIMULATION: [
        { skillName: "Problem Solving Under Pressure", ontologyRef: "skill:problem_solving:pressure", category: "Problem_Solving", demonstratedConfidence: 0.65 },
        { skillName: "Communication", ontologyRef: "skill:communication:verbal", category: "Communication", demonstratedConfidence: 0.60 },
      ],
    };

    return {
      baseConfidence: 0.6,
      extractedFeatures: { stub: true, sourceType },
      skills: stubSkills[sourceType] ?? [],
    };
  }
}
