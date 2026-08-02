import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectQueue } from "@nestjs/bull";
import { Queue } from "bull";
import { v2 as cloudinary } from "cloudinary";
import { prisma, EvidenceRecord } from "@higgs/database";
import { CreateEvidenceDto } from "./dto/create-evidence.dto";

@Injectable()
export class EvidenceService {
  constructor(
    private config: ConfigService,
    @InjectQueue("evidence-ingestion") private evidenceQueue: Queue
  ) {
    // Initialize Cloudinary
    cloudinary.config({
      cloud_name: this.config.get("CLOUDINARY_CLOUD_NAME"),
      api_key: this.config.get("CLOUDINARY_API_KEY"),
      api_secret: this.config.get("CLOUDINARY_API_SECRET"),
    });
  }

  // ─── Generate Signed Upload Params ────────────────────────────────────────

  async generateUploadSignature(userId: string, evidenceType: string) {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const folder = `higgs/${userId}/${evidenceType}`;

    const paramsToSign = {
      timestamp,
      folder,
      context: `userId=${userId}|evidenceType=${evidenceType}`,
      upload_preset: this.config.get("CLOUDINARY_UPLOAD_PRESET"),
    };

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      this.config.get("CLOUDINARY_API_SECRET") ?? ""
    );

    return {
      signature,
      timestamp,
      folder,
      apiKey: this.config.get("CLOUDINARY_API_KEY"),
      cloudName: this.config.get("CLOUDINARY_CLOUD_NAME"),
      uploadPreset: this.config.get("CLOUDINARY_UPLOAD_PRESET"),
    };
  }

  // ─── Cloudinary Webhook Handler ───────────────────────────────────────────

  async handleCloudinaryWebhook(body: unknown, signature: string, timestamp: string) {
    // Verify webhook signature
    const payload = body as Record<string, unknown>;
    const expectedSignature = cloudinary.utils.api_sign_request(
      { public_id: payload.public_id, version: payload.version, timestamp },
      this.config.get("CLOUDINARY_API_SECRET") ?? ""
    );

    if (expectedSignature !== signature) {
      throw new BadRequestException("Invalid Cloudinary webhook signature");
    }

    // Extract user context from Cloudinary metadata
    const context = payload.context as Record<string, Record<string, string>> | undefined;
    const userId = context?.custom?.userId;
    const evidenceType = context?.custom?.evidenceType as string;

    if (!userId) return { status: "ignored", reason: "no userId in context" };

    // Create EvidenceRecord in PostgreSQL
    const record = await prisma.evidenceRecord.create({
      data: {
        userId,
        sourceType: evidenceType as "CLOUDINARY_FILE" | "PROJECT_DOC" | "CERTIFICATION",
        cloudinaryId: payload.public_id as string,
        cloudinaryUrl: payload.secure_url as string,
        status: "PENDING",
        metadata: payload as object,
      },
    });

    // Enqueue ingestion job
    const job = await this.evidenceQueue.add(
      "process-evidence",
      {
        userId,
        evidenceRecordId: record.id,
        sourceType: evidenceType,
        cloudinaryId: payload.public_id,
        metadata: payload,
      },
      {
        attempts: 3,
        backoff: { type: "exponential", delay: 2000 },
        removeOnComplete: 50,
        removeOnFail: 100,
      }
    );

    // Store job ID
    await prisma.evidenceRecord.update({
      where: { id: record.id },
      data: { jobId: job.id?.toString() },
    });

    return { status: "queued", evidenceRecordId: record.id, jobId: job.id };
  }

  // ─── Create Evidence Record (manual) ─────────────────────────────────────

  async createEvidenceRecord(
    userId: string,
    dto: CreateEvidenceDto
  ): Promise<EvidenceRecord & { jobId?: string | number }> {
    const record = await prisma.evidenceRecord.create({
      data: {
        userId,
        sourceType: dto.sourceType,
        cloudinaryId: dto.cloudinaryId,
        status: "PENDING",
        metadata: dto.metadata as object,
      },
    });

    const job = await this.evidenceQueue.add("process-evidence", {
      userId,
      evidenceRecordId: record.id,
      sourceType: dto.sourceType,
      cloudinaryId: dto.cloudinaryId,
      metadata: dto.metadata,
    });

    return {
      ...record,
      jobId: job.id?.toString() ?? null,
    };
  }

  // ─── List Evidence ────────────────────────────────────────────────────────

  async listEvidenceForUser(userId: string): Promise<EvidenceRecord[]> {
    return prisma.evidenceRecord.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
  }

  // ─── Get Evidence Status ──────────────────────────────────────────────────

  async getEvidenceStatus(id: string, userId: string): Promise<EvidenceRecord> {
    const record = await prisma.evidenceRecord.findFirst({
      where: { id, userId },
    });

    if (!record) throw new NotFoundException("Evidence record not found");
    return record;
  }
}
