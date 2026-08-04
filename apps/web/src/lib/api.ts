import { redirect } from "next/navigation";

/**
 * Server-side typed API client for Next.js Server Components.
 * Uses the session's accessToken to make authenticated requests to the NestJS API.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

// ── Types ──────────────────────────────────────────────────────────────────────

export interface Competency {
  competencyName: string;
  gnnScore: number;
  confidenceInterval: number;
  version: number;
  skillCount: number;
  evidenceCount: number;
}

export interface GenomeData {
  userId: string;
  version: number;
  computedAt: string;
  competencies: Competency[];
  evidenceCount: number;
  completedEvidenceCount: number;
  overallConfidence: number;
  graph: {
    evidence: unknown[];
    skills: unknown[];
    competencies: unknown[];
  };
}

export interface EvidenceSummary {
  totalEvidence: number;
  completedEvidence: number;
  failedEvidence: number;
  byType: { type: string; count: number }[];
}

// Raw shape returned by /user/evidence-summary
interface RawEvidenceSummary {
  byStatus: { status: string; _count: { id: number } }[];
  byType: { sourceType: string; _count: { id: number } }[];
}

// Raw shape returned by /user/audit-log
interface RawAuditLog {
  userId: string;
  events: AuditEvent[];
  count: number;
}

export interface EvidenceRecord {
  id: string;
  userId: string;
  sourceType: string;
  status: string;
  cloudinaryUrl?: string;
  sourceUrl?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  graphNodeId?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  mode: string;
  orgId?: string;
  createdAt: string;
}

export interface AuditEvent {
  id: string;
  action: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface BenchmarkRole {
  id: string;
  roleName: string;
  roleCategory: string;
  version: number;
  participantCount: number;
  benchmarkUpdatedAt: string;
}

export interface BenchmarkGap {
  competencyName: string;
  currentScore: number;
  targetScore: number;
  gapScore: number;
  weight: number;
}

export interface GeminiRecommendationAction {
  id: string;
  title: string;
  desc: string;
  impact: "high" | "medium" | "quick";
  impactBadge: string;
  resources: number;
  skills: string;
  gain: string;
  time: string;
  category?: string;
}

export interface GeminiRoadmapPhase {
  phase: number;
  name: string;
  time: string;
  desc: string;
  done: boolean;
}

export interface GeminiAiInsight {
  summary: string;
  topStrength?: string;
  biggestOpportunity?: string;
}

export interface GeminiRecommendations {
  actions: GeminiRecommendationAction[];
  roadmap: GeminiRoadmapPhase[];
  insight: GeminiAiInsight;
}

export interface BenchmarkComparison {
  userId: string;
  role: string;
  roleCategory: string;
  overallFitScore: number;
  gaps: BenchmarkGap[];
  benchmarkVersion: number;
  comparedAt: string;
  narrative?: string;
  recommendations?: GeminiRecommendations;
}


export interface CompetencyNarration {
  competencyName: string;
  gnnScore: number;
  confidenceInterval: number;
  narration: string;
  available: boolean;
}

// ── Core Fetcher ───────────────────────────────────────────────────────────────

async function apiFetch<T>(
  endpoint: string,
  token: string,
  options: RequestInit = {}
): Promise<T | null> {
  if (!token) {
    redirect("/sign-in");
  }

  try {
    const res = await fetch(`${API_BASE}/api/v1${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
      // Next.js caching — revalidate data every 30 seconds
      next: { revalidate: 30 },
    });

    if (!res.ok) {
      if (res.status === 401) {
        console.warn(`[api] ${endpoint} → 401 Unauthorized. Session token is invalid or expired. Redirecting to sign-in...`);
        redirect("/sign-in");
      }
      console.error(`[api] ${endpoint} → ${res.status} ${res.statusText}`);
      return null;
    }

    return res.json() as Promise<T>;
  } catch (err) {
    if ((err as any)?.digest?.startsWith("NEXT_REDIRECT")) {
      throw err;
    }
    console.error(`[api] ${endpoint} → fetch error:`, err);
    return null;
  }
}

// ── API Functions ──────────────────────────────────────────────────────────────

/** GET /api/v1/genome — Full capability genome with GNN scores */
export async function getGenome(token: string): Promise<GenomeData | null> {
  return apiFetch<GenomeData>("/genome", token);
}

/** GET /api/v1/evidence — All evidence records for the authenticated user */
export async function getEvidence(token: string): Promise<EvidenceRecord[]> {
  const result = await apiFetch<EvidenceRecord[]>("/evidence", token);
  return result ?? [];
}

/** GET /api/v1/user/evidence-summary — Ingestion counts by type/status */
export async function getEvidenceSummary(token: string): Promise<EvidenceSummary | null> {
  const raw = await apiFetch<RawEvidenceSummary>("/user/evidence-summary", token);
  if (!raw) return null;

  const total = raw.byStatus.reduce((s, r) => s + r._count.id, 0);
  const completed = raw.byStatus.find((r) => r.status === "COMPLETED")?._count.id ?? 0;
  const failed = raw.byStatus.find((r) => r.status === "FAILED")?._count.id ?? 0;

  return {
    totalEvidence: total,
    completedEvidence: completed,
    failedEvidence: failed,
    byType: raw.byType.map((t) => ({ type: t.sourceType, count: t._count.id })),
  };
}

/** GET /api/v1/user/profile — Authenticated user's profile */
export async function getUserProfile(token: string): Promise<UserProfile | null> {
  return apiFetch<UserProfile>("/user/profile", token);
}

/** GET /api/v1/user/audit-log — Recent user activity log */
export async function getAuditLog(token: string): Promise<AuditEvent[]> {
  const result = await apiFetch<RawAuditLog>("/user/audit-log", token);
  return result?.events ?? [];
}

/** GET /api/v1/benchmark/roles — All available role benchmarks */
export async function getBenchmarkRoles(token: string): Promise<{ roles: BenchmarkRole[] }> {
  const result = await apiFetch<{ roles: BenchmarkRole[] }>("/benchmark/roles", token);
  return result ?? { roles: [] };
}

/** GET /api/v1/benchmark/compare/:roleCategory — Compare genome against a role */
export async function compareBenchmark(
  token: string,
  roleCategory: string
): Promise<BenchmarkComparison | null> {
  return apiFetch<BenchmarkComparison>(`/benchmark/compare/${roleCategory}`, token, {
    next: { revalidate: 0 }, // Always fresh for user-selected role
  });
}

/** GET /api/v1/genome/:competencyName/narration — Claude narration for a single competency */
export async function getCompetencyNarration(
  token: string,
  competencyName: string
): Promise<CompetencyNarration | null> {
  return apiFetch<CompetencyNarration>(`/genome/${competencyName}/narration`, token, {
    next: { revalidate: 0 }, // Always fresh — Claude narrates the latest genome
  });
}

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Map competency API name to display label */
export function competencyDisplayName(name: string): string {
  const MAP: Record<string, string> = {
    Technical_Depth: "Technical Depth",
    Execution_Capability: "Execution Capability",
    Communication: "Communication",
    Learning_Adaptability: "Learning Adaptability",
    Problem_Solving: "Problem Solving",
    Systems_Thinking: "Systems Thinking",
    Business_Thinking: "Business Thinking",
    Leadership_Collaboration: "Leadership & Collaboration",
  };
  return MAP[name] ?? name.replace(/_/g, " ");
}

/** Compute HIGGS Score™ from genome competencies (weighted average × 10) */
export function computeHiggsScore(competencies: Competency[]): number {
  if (!competencies.length) return 0;
  const avg = competencies.reduce((s, c) => s + c.gnnScore, 0) / competencies.length;
  return Math.round(avg * 10);
}

/** Compute growth velocity as difference vs previous version (placeholder: +N pts) */
export function computeGrowthVelocity(competencies: Competency[]): number {
  if (!competencies.length) return 0;
  // If competencies carry a prior score, use that. Otherwise estimate.
  return competencies.reduce((s, c) => s + Math.max(0, c.gnnScore - 70), 0) / competencies.length;
}

/** Get confidence label from 0..1 value */
export function confidenceLabel(conf: number): string {
  if (conf >= 0.9) return "Very High";
  if (conf >= 0.75) return "High";
  if (conf >= 0.55) return "Moderate";
  return "Low";
}

/** Map evidence sourceType to a human-readable category */
export function evidenceCategory(sourceType: string): string {
  const MAP: Record<string, string> = {
    GITHUB: "GitHub",
    RESUME: "Documents",
    CERTIFICATE: "Certificates",
    PROJECT: "Projects",
    EXPERIENCE: "Experience",
    SIMULATION: "Simulations",
    DOCUMENT: "Documents",
  };
  return MAP[sourceType] ?? sourceType;
}
