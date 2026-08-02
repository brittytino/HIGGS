import { Process, Processor } from "@nestjs/bull";
import { Logger } from "@nestjs/common";
import { Job } from "bull";
import { prisma } from "@helix/database";
import { createEvidenceNode } from "@helix/graph";
import { AiClientService } from "../ai-client/ai-client.service";
import { HelixGateway } from "../gateway/helix.gateway";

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
    private readonly gateway: HelixGateway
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

      // 4. Mark as COMPLETED
      await prisma.evidenceRecord.update({
        where: { id: evidenceRecordId },
        data: {
          status: "COMPLETED",
          graphNodeId: evidenceRecordId,
          processingCompletedAt: new Date(),
        },
      });

      // 5. Trigger GNN recomputation (async, non-blocking)
      await this.aiClient.triggerGnnRecompute(userId);

      // 6. Emit completion to user
      this.gateway.emitToUser(userId, {
        type: "EVIDENCE_STATUS_UPDATE",
        evidenceRecordId,
        status: "COMPLETED",
        message: "Evidence processed and added to your capability graph!",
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
