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

  // ─── Narrate Genome (Layer 3 — Gemini) ───────────────────────────────────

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

  // ─── Narrate Competency (Layer 3 — Gemini) ────────────────────────────────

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

  // ─── Generate Recommendations (Layer 3 — Gemini API) ──────────────────────

  async generateRecommendations(params: {
    userId: string;
    roleCategory: string;
    ocr_details?: string[];
    gaps?: any[];
    genome?: any;
  }): Promise<{ recommendations: Record<string, unknown> | null; available: boolean }> {
    try {
      const response = await fetch(
        `${this.aiServiceUrl}/api/v1/narration/recommendations`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(params),
        },
      );
      if (!response.ok) throw new Error(`Recommendations failed: ${response.statusText}`);
      return response.json() as Promise<{ recommendations: Record<string, unknown> | null; available: boolean }>;
    } catch (error) {
      this.logger.warn("Recommendations generation unavailable:", error);
      return { recommendations: null, available: false };
    }
  }

  // ─── Stub Extraction (Fallback) ───────────────────────────────────────────

  private stubExtraction(sourceType: string, metadata?: Record<string, unknown>): ExtractionResult {
    return {
      baseConfidence: 0.6,
      extractedFeatures: { stub: true, sourceType },
      skills: [],
    };
  }
}
