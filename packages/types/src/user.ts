import { z } from "zod";

// ─── Enums ───────────────────────────────────────────────────────────────────

export const ModeEnum = z.enum(["COMPANY", "STUDENT", "INSTITUTION_ADMIN"]);
export type Mode = z.infer<typeof ModeEnum>;

export const OrgTypeEnum = z.enum(["COMPANY", "INSTITUTION"]);
export type OrgType = z.infer<typeof OrgTypeEnum>;

export const SourceTypeEnum = z.enum([
  "CLOUDINARY_FILE",
  "GITHUB",
  "PROJECT_DOC",
  "CERTIFICATION",
  "EXPERIENCE",
]);
export type SourceType = z.infer<typeof SourceTypeEnum>;

export const JobStatusEnum = z.enum([
  "PENDING",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
]);
export type JobStatus = z.infer<typeof JobStatusEnum>;

// ─── User Schemas ─────────────────────────────────────────────────────────────

export const UserSchema = z.object({
  id: z.string().cuid(),
  email: z.string().email(),
  name: z.string().nullable(),
  mode: ModeEnum,
  orgId: z.string().nullable(),
  githubConnected: z.boolean().default(false),
  createdAt: z.coerce.date(),
});
export type User = z.infer<typeof UserSchema>;

export const CreateUserSchema = z.object({
  email: z.string().email("Invalid email address"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  mode: ModeEnum,
  orgName: z.string().optional(),
});
export type CreateUser = z.infer<typeof CreateUserSchema>;

export const SignInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});
export type SignIn = z.infer<typeof SignInSchema>;

export const UpdateUserSchema = z.object({
  name: z.string().min(2).optional(),
  mode: ModeEnum.optional(),
});
export type UpdateUser = z.infer<typeof UpdateUserSchema>;

// ─── Organization Schemas ─────────────────────────────────────────────────────

export const OrganizationSchema = z.object({
  id: z.string().cuid(),
  name: z.string(),
  type: OrgTypeEnum,
  createdAt: z.coerce.date(),
});
export type Organization = z.infer<typeof OrganizationSchema>;

// ─── Auth Schemas ─────────────────────────────────────────────────────────────

export const AuthResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  user: UserSchema,
});
export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export const JwtPayloadSchema = z.object({
  sub: z.string(),
  email: z.string().email(),
  mode: ModeEnum,
  iat: z.number().optional(),
  exp: z.number().optional(),
});
export type JwtPayload = z.infer<typeof JwtPayloadSchema>;
