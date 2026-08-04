import { Process, Processor } from "@nestjs/bull";
import { Logger } from "@nestjs/common";
import { Job } from "bull";
import { prisma } from "@higgs/database";
import {
  createEvidenceNode,
  linkEvidenceToSkills,
  computeCorroborations,
  boostCorroboratedSkills,
} from "@higgs/graph";
import { AiClientService } from "../ai-client/ai-client.service";
import { HiggsGateway } from "../gateway/higgs.gateway";

export interface EvidenceJobPayload {
  userId: string;
  evidenceRecordId: string;
  sourceType: string;
  cloudinaryId?: string;
  githubRepoIds?: number[];
  metadata?: Record<string, unknown>;
}

@Processor("evidence-ingestion")
export class EvidenceProcessor {
  private readonly logger = new Logger(EvidenceProcessor.name);

  constructor(
    private readonly aiClient: AiClientService,
    private readonly gateway: HiggsGateway
  ) {}

  @Process("process-evidence")
  async processEvidence(job: Job<EvidenceJobPayload>) {
    const { userId, evidenceRecordId, sourceType, cloudinaryId, metadata } = job.data;

    this.logger.log(`Processing evidence ${evidenceRecordId} for user ${userId}`);

    try {
      // 1. Mark as PROCESSING
      await prisma.evidenceRecord.update({
        where: { id: evidenceRecordId },
        data: { status: "PROCESSING", processingStartedAt: new Date() },
      });

      // Emit real-time status to user via WebSocket
      this.gateway.emitToUser(userId, {
        type: "EVIDENCE_STATUS_UPDATE",
        evidenceRecordId,
        status: "PROCESSING",
        message: "Extracting features from your evidence...",
      });

      // 2. Call FastAPI AI Service to extract features
      const extractionResult = await this.aiClient.extractEvidence({
        evidenceRecordId,
        sourceType,
        cloudinaryId,
        userId,
        metadata,
      });

      // 3. Create EvidenceNode in Neo4j
      await createEvidenceNode({
        userId,
        evidenceRecordId,
        sourceType,
        cloudinaryPublicId: cloudinaryId,
        baseConfidence: extractionResult.baseConfidence,
        extractedFeatures: extractionResult.extractedFeatures,
      });

      // 4. Link EvidenceNode → SkillNodes (critical for GNN to read)
      if (extractionResult.skills && extractionResult.skills.length > 0) {
        await linkEvidenceToSkills({
          evidenceNodeId: evidenceRecordId,
          skills: extractionResult.skills,
        });
        this.logger.log(
          `Linked ${extractionResult.skills.length} skills to evidence ${evidenceRecordId}`
        );
      }

      // 5. Mark as COMPLETED and store AI computed features & skills
      await prisma.evidenceRecord.update({
        where: { id: evidenceRecordId },
        data: {
          status: "COMPLETED",
          graphNodeId: evidenceRecordId,
          processingCompletedAt: new Date(),
          metadata: JSON.parse(
            JSON.stringify({
              ...((metadata as object) || {}),
              extractedFeatures: extractionResult.extractedFeatures,
              skills: extractionResult.skills,
              baseConfidence: extractionResult.baseConfidence,
            })
          ),
        },
      });



      // 6. Trigger GNN recomputation (async, non-blocking)
      await this.aiClient.triggerGnnRecompute(userId);

      // 7. Cross-Evidence Consistency Engine — compute CORROBORATES edges
      //    and boost skill confidence for skills backed by multiple sources (§3, §10)
      try {
        const corroborations = await computeCorroborations(userId);
        await boostCorroboratedSkills(userId);
        this.logger.log(
          `Corroboration: ${corroborations.length} evidence pairs linked for user ${userId}`
        );
      } catch (corrErr) {
        // Non-fatal: corroboration failure should not fail evidence processing
        this.logger.warn("Corroboration engine error (non-fatal):", corrErr);
      }

      // 7. Emit completion events to user
      this.gateway.emitToUser(userId, {
        type: "EVIDENCE_STATUS_UPDATE",
        evidenceRecordId,
        status: "COMPLETED",
        message: "Evidence processed and added to your capability graph!",
      });

      this.gateway.emitToUser(userId, {
        type: "GENOME_RECOMPUTED",
        userId,
        version: Date.now(), // version bump — frontend uses this to re-fetch genome
      });

      this.logger.log(`Evidence ${evidenceRecordId} processed successfully`);
    } catch (error) {
      this.logger.error(`Failed to process evidence ${evidenceRecordId}:`, error);

      await prisma.evidenceRecord.update({
        where: { id: evidenceRecordId },
        data: {
          status: "FAILED",
          errorMessage: error instanceof Error ? error.message : "Unknown error",
        },
      });

      this.gateway.emitToUser(userId, {
        type: "EVIDENCE_STATUS_UPDATE",
        evidenceRecordId,
        status: "FAILED",
        message: "Processing failed. Please try again.",
      });

      throw error; // Let BullMQ handle retry logic
    }
  }
}
