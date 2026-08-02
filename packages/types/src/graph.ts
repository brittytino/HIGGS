import { z } from "zod";

// ─── Graph Node Schemas ───────────────────────────────────────────────────────

export const SkillNodeSchema = z.object({
  id: z.string(),
  skillName: z.string(),
  ontologyRef: z.string(),
  category: z.string(),
  confidence: z.number().min(0).max(1),
});
export type SkillNode = z.infer<typeof SkillNodeSchema>;

export const CompetencyNodeSchema = z.object({
  id: z.string(),
  competencyName: z.string(),
  gnnScore: z.number().min(0).max(100),
  confidenceInterval: z.number().min(0).max(1),
  version: z.number(),
  supportingSkills: z.array(SkillNodeSchema).optional(),
  supportingEvidence: z.array(z.string()).optional(), // evidence node IDs
});
export type CompetencyNode = z.infer<typeof CompetencyNodeSchema>;

export const EvidenceGraphNodeSchema = z.object({
  id: z.string(),
  sourceType: z.string(),
  cloudinaryPublicId: z.string().nullable(),
  baseConfidence: z.number().min(0).max(1),
  capturedAt: z.coerce.date(),
  extractedFeatures: z.record(z.unknown()),
  demonstratedSkills: z.array(SkillNodeSchema).optional(),
});
export type EvidenceGraphNode = z.infer<typeof EvidenceGraphNodeSchema>;

// ─── Capability Genome ────────────────────────────────────────────────────────

export const CapabilityGenomeSchema = z.object({
  userId: z.string(),
  version: z.number(),
  computedAt: z.coerce.date(),
  competencies: z.array(CompetencyNodeSchema),
  evidenceCount: z.number(),
  overallConfidence: z.number().min(0).max(1),
  asOf: z.coerce.date().optional(), // for time-travel queries
});
export type CapabilityGenome = z.infer<typeof CapabilityGenomeSchema>;

// ─── Benchmark Schemas ────────────────────────────────────────────────────────

export const RoleBenchmarkTargetSchema = z.object({
  competencyName: z.string(),
  targetScore: z.number().min(0).max(100),
  weight: z.number().min(0).max(1),
  description: z.string().optional(),
});
export type RoleBenchmarkTarget = z.infer<typeof RoleBenchmarkTargetSchema>;

export const RoleBenchmarkSchema = z.object({
  id: z.string(),
  roleName: z.string(),
  roleCategory: z.enum([
    "SOFTWARE_ENGINEER",
    "DATA_SCIENTIST",
    "PRODUCT_MANAGER",
    "UX_DESIGNER",
    "DEVOPS_ENGINEER",
  ]),
  weightedTargets: z.array(RoleBenchmarkTargetSchema),
  benchmarkUpdatedAt: z.coerce.date(),
  version: z.number(),
  participantCount: z.number(), // how many users contributed to this benchmark
});
export type RoleBenchmark = z.infer<typeof RoleBenchmarkSchema>;

// ─── Benchmark Comparison ─────────────────────────────────────────────────────

export const CompetencyGapSchema = z.object({
  competencyName: z.string(),
  currentScore: z.number().min(0).max(100),
  targetScore: z.number().min(0).max(100),
  gapScore: z.number(), // negative = gap, positive = exceeds
  evidenceSuggestions: z.array(
    z.object({
      type: z.string(),
      description: z.string(),
      estimatedImpact: z.number().min(0).max(1),
    })
  ).optional(),
});
export type CompetencyGap = z.infer<typeof CompetencyGapSchema>;

export const BenchmarkComparisonSchema = z.object({
  userId: z.string(),
  role: z.string(),
  overallFitScore: z.number().min(0).max(100),
  gaps: z.array(CompetencyGapSchema),
  comparedAt: z.coerce.date(),
  benchmarkVersion: z.number(),
  narrative: z.string().optional(), // LLM narration, constrained to graph output
});
export type BenchmarkComparison = z.infer<typeof BenchmarkComparisonSchema>;

// ─── Ontology ─────────────────────────────────────────────────────────────────

/**
 * The HIGGS competency ontology — fixed taxonomy version 1.0
 * These are the top-level competency domains tracked across all roles.
 */
export const HIGGS_COMPETENCIES = [
  "Technical_Depth",
  "Systems_Thinking",
  "Problem_Solving",
  "Business_Thinking",
  "Communication",
  "Execution_Capability",
  "Learning_Adaptability",
  "Leadership_Collaboration",
] as const;

export type HiggsCompetency = (typeof HIGGS_COMPETENCIES)[number];

export const HiggsCompetencySchema = z.enum(HIGGS_COMPETENCIES);
