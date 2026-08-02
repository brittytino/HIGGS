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
      return this.stubExtraction(params.sourceType);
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

  // ─── Stub Extraction (Phase 1 Placeholder) ────────────────────────────────

  private stubExtraction(sourceType: string): ExtractionResult {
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
      ],
      EXPERIENCE: [
        { skillName: "Team Collaboration", ontologyRef: "skill:leadership:collaboration", category: "Leadership_Collaboration", demonstratedConfidence: 0.5 },
      ],
    };

    return {
      baseConfidence: 0.6,
      extractedFeatures: { stub: true, sourceType },
      skills: stubSkills[sourceType] ?? [],
    };
  }
}
