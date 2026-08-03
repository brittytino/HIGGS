import { z } from "zod";
import { SourceTypeEnum, JobStatusEnum } from "./user.js";






// ─── Evidence Schemas ─────────────────────────────────────────────────────────

export const EvidenceRecordSchema = z.object({
  id: z.string().cuid(),
  userId: z.string(),
  sourceType: SourceTypeEnum,
  cloudinaryId: z.string().nullable(),
  status: JobStatusEnum,
  graphNodeId: z.string().nullable(),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});
export type EvidenceRecord = z.infer<typeof EvidenceRecordSchema>;

export const CreateEvidenceSchema = z.object({
  sourceType: SourceTypeEnum,
  cloudinaryId: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type CreateEvidence = z.infer<typeof CreateEvidenceSchema>;

// ─── Cloudinary Upload ────────────────────────────────────────────────────────

export const CloudinaryUploadSchema = z.object({
  publicId: z.string(),
  secureUrl: z.string().url(),
  format: z.string(),
  resourceType: z.string(),
  bytes: z.number(),
  originalFilename: z.string(),
  uploadedAt: z.coerce.date(),
});
export type CloudinaryUpload = z.infer<typeof CloudinaryUploadSchema>;

export const CloudinaryWebhookSchema = z.object({
  public_id: z.string(),
  secure_url: z.string().url(),
  format: z.string(),
  resource_type: z.string(),
  bytes: z.number(),
  original_filename: z.string(),
  created_at: z.string(),
  notification_type: z.string(),
  context: z.object({
    custom: z.object({
      userId: z.string(),
      evidenceType: SourceTypeEnum,
      evidenceRecordId: z.string().optional(),
    }).optional(),
  }).optional(),
});
export type CloudinaryWebhook = z.infer<typeof CloudinaryWebhookSchema>;

// ─── Experience / Timeline ────────────────────────────────────────────────────

export const ExperienceEntrySchema = z.object({
  id: z.string().cuid(),
  role: z.string().min(1, "Role is required"),
  company: z.string().min(1, "Company is required"),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().nullable(),
  isCurrent: z.boolean().default(false),
  description: z.string().optional(),
  skills: z.array(z.string()).optional(),
});
export type ExperienceEntry = z.infer<typeof ExperienceEntrySchema>;

export const CreateExperienceSchema = ExperienceEntrySchema.omit({ id: true });
export type CreateExperience = z.infer<typeof CreateExperienceSchema>;

// ─── GitHub ───────────────────────────────────────────────────────────────────

export const GitHubRepoSchema = z.object({
  id: z.number(),
  name: z.string(),
  fullName: z.string(),
  description: z.string().nullable(),
  language: z.string().nullable(),
  stargazersCount: z.number(),
  forksCount: z.number(),
  isPrivate: z.boolean(),
  updatedAt: z.coerce.date(),
  htmlUrl: z.string().url(),
});
export type GitHubRepo = z.infer<typeof GitHubRepoSchema>;

export const GitHubConnectionStatusSchema = z.object({
  connected: z.boolean(),
  username: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  repoCount: z.number().nullable(),
  lastSyncedAt: z.coerce.date().nullable(),
});
export type GitHubConnectionStatus = z.infer<typeof GitHubConnectionStatusSchema>;

// ─── Job Queue Events ─────────────────────────────────────────────────────────

export const EvidenceJobPayloadSchema = z.object({
  userId: z.string(),
  evidenceRecordId: z.string(),
  sourceType: SourceTypeEnum,
  cloudinaryId: z.string().optional(),
  githubRepoIds: z.array(z.number()).optional(),
  metadata: z.record(z.unknown()).optional(),
});
export type EvidenceJobPayload = z.infer<typeof EvidenceJobPayloadSchema>;

// ─── WebSocket Events ─────────────────────────────────────────────────────────

export const SocketEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("EVIDENCE_STATUS_UPDATE"),
    evidenceRecordId: z.string(),
    status: JobStatusEnum,
    message: z.string().optional(),
  }),
  z.object({
    type: z.literal("GENOME_RECOMPUTED"),
    userId: z.string(),
    version: z.number(),
  }),
  z.object({
    type: z.literal("GITHUB_SYNC_PROGRESS"),
    repoName: z.string(),
    progress: z.number().min(0).max(100),
    message: z.string(),
  }),
]);
export type SocketEvent = z.infer<typeof SocketEventSchema>;
