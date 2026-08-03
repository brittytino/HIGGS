import { runQuery } from "../driver";

// ─── Temporal Graph Queries ───────────────────────────────────────────────────

/**
 * Get evidence nodes captured before or at a given date (time-travel query).
 * Used by the Evidence Timeline scrubber: "what did my genome look like 6 months ago?"
 */
export async function getEvidenceAsOf(userId: string, asOf: Date) {
  const cypher = `
    MATCH (p:Person {userId: $userId})-[:HAS_EVIDENCE]->(e:EvidenceNode)
    WHERE e.capturedAt <= datetime($asOfISO)
    OPTIONAL MATCH (e)-[d:DEMONSTRATES]->(s:SkillNode)
    OPTIONAL MATCH (s)-[c:CONTRIBUTES_TO]->(comp:CompetencyNode {userId: $userId})
    RETURN e,
           collect(DISTINCT { skill: s, confidence: d.confidence }) AS skills,
           collect(DISTINCT comp) AS competencies
    ORDER BY e.capturedAt DESC
  `;

  return runQuery<{
    e: Record<string, unknown>;
    skills: Array<{ skill: Record<string, unknown>; confidence: number }>;
    competencies: Array<Record<string, unknown>>;
  }>(cypher, {
    userId,
    asOfISO: asOf.toISOString(),
  });
}

/**
 * Snapshot competency scores as of a given date.
 * Returns the GNN scores that were active at that point (uses version timestamp).
 */
export async function getCompetencySnapshotAsOf(userId: string, asOf: Date) {
  const cypher = `
    MATCH (p:Person {userId: $userId})-[:HAS_COMPETENCY]->(comp:CompetencyNode)
    WHERE comp.updatedAt <= datetime($asOfISO)
    RETURN comp.competencyName AS competencyName,
           comp.gnnScore AS gnnScore,
           comp.confidenceInterval AS confidenceInterval,
           comp.updatedAt AS updatedAt,
           comp.version AS version
    ORDER BY comp.gnnScore DESC
  `;

  return runQuery<{
    competencyName: string;
    gnnScore: number;
    confidenceInterval: number;
    updatedAt: string;
    version: number;
  }>(cypher, { userId, asOfISO: asOf.toISOString() });
}

/**
 * Get all evidence events for building the timeline scrubber.
 * Returns evidence in chronological order with labels for the UI.
 */
export async function getEvidenceTimeline(userId: string) {
  const cypher = `
    MATCH (p:Person {userId: $userId})-[:HAS_EVIDENCE]->(e:EvidenceNode)
    OPTIONAL MATCH (e)-[:DEMONSTRATES]->(s:SkillNode)
    RETURN e.id AS id,
           e.sourceType AS sourceType,
           e.baseConfidence AS baseConfidence,
           e.capturedAt AS capturedAt,
           count(DISTINCT s) AS skillCount
    ORDER BY e.capturedAt ASC
  `;

  return runQuery<{
    id: string;
    sourceType: string;
    baseConfidence: number;
    capturedAt: string;
    skillCount: number;
  }>(cypher, { userId });
}
