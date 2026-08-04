import { runWriteQuery, runQuery } from "../driver";
import { addCorroborationEdge } from "./evidence";

// ─── Cross-Evidence Consistency Engine ────────────────────────────────────────

export interface CorroborationResult {
  sourceEvidenceId: string;
  targetEvidenceId: string;
  sharedSkills: string[];
  consistencyScore: number;
}

/**
 * Computes and writes CORROBORATES edges between EvidenceNodes that share skills.
 *
 * Logic: For each pair of EvidenceNodes belonging to a user, if they both
 * DEMONSTRATE the same SkillNode, a CORROBORATES edge is written with a
 * consistencyScore = (shared skills / union of all skills) — Jaccard similarity.
 *
 * This is the Cross-Evidence Consistency Engine described in §3 & §10 of Project.md.
 * Called after every GNN recompute so the graph always reflects the latest state.
 */
export async function computeCorroborations(
  userId: string
): Promise<CorroborationResult[]> {
  // Find all pairs of EvidenceNodes that share at least one SkillNode
  const cypher = `
    MATCH (p:Person {userId: $userId})-[:HAS_EVIDENCE]->(e1:EvidenceNode)
    MATCH (p)-[:HAS_EVIDENCE]->(e2:EvidenceNode)
    WHERE e1.id < e2.id   // avoid duplicate pairs
    MATCH (e1)-[:DEMONSTRATES]->(s:SkillNode)<-[:DEMONSTRATES]-(e2)
    WITH e1, e2, collect(DISTINCT s.ontologyRef) AS sharedSkills
    WHERE size(sharedSkills) > 0
    // Count total distinct skills across both nodes for Jaccard denominator
    MATCH (e1)-[:DEMONSTRATES]->(s1:SkillNode)
    WITH e1, e2, sharedSkills, collect(DISTINCT s1.ontologyRef) AS skills1
    MATCH (e2)-[:DEMONSTRATES]->(s2:SkillNode)
    WITH e1, e2, sharedSkills, skills1, collect(DISTINCT s2.ontologyRef) AS skills2
    WITH e1, e2, sharedSkills,
         size(apoc.coll.toSet(skills1 + skills2)) AS unionCount
    RETURN e1.id AS sourceId,
           e2.id AS targetId,
           sharedSkills,
           toFloat(size(sharedSkills)) / toFloat(unionCount) AS consistencyScore
    ORDER BY consistencyScore DESC
  `;

  const results = await runQuery<{
    sourceId: string;
    targetId: string;
    sharedSkills: string[];
    consistencyScore: number;
  }>(cypher, { userId });

  // Write CORROBORATES edges for all pairs with meaningful overlap (score > 0.1)
  const corroborations: CorroborationResult[] = [];

  for (const row of results) {
    if (row.consistencyScore < 0.1) continue;

    await addCorroborationEdge({
      sourceEvidenceId: row.sourceId,
      targetEvidenceId: row.targetId,
      consistencyScore: row.consistencyScore,
    });

    corroborations.push({
      sourceEvidenceId: row.sourceId,
      targetEvidenceId: row.targetId,
      sharedSkills: row.sharedSkills,
      consistencyScore: row.consistencyScore,
    });
  }

  return corroborations;
}

/**
 * Boost skill confidence on SkillNodes that are corroborated by multiple evidence sources.
 * Called after CORROBORATES edges are written.
 *
 * Confidence boost formula:
 *   corroboratedConfidence = 1 - (1 - c1) × (1 - c2) × ... × (1 - cn)
 * (probabilistic OR of independent evidence sources — standard Bayesian combination)
 */
export async function boostCorroboratedSkills(userId: string): Promise<void> {
  const cypher = `
    MATCH (p:Person {userId: $userId})-[:HAS_EVIDENCE]->(e:EvidenceNode)-[d:DEMONSTRATES]->(s:SkillNode)
    WITH s, collect(d.confidence) AS confidences
    WHERE size(confidences) > 1
    WITH s,
         reduce(acc = 1.0, c IN confidences | acc * (1.0 - c)) AS complementProduct
    SET s.corroboratedConfidence = 1.0 - complementProduct,
        s.corroborationCount = size(confidences),
        s.updatedAt = datetime()
    RETURN s.ontologyRef AS skill, s.corroboratedConfidence AS boostedConfidence
  `;

  await runWriteQuery(cypher, { userId });
}

/**
 * Get corroboration summary for a user (used by the frontend provenance drill-down).
 */
export async function getCorroborationSummary(userId: string) {
  const cypher = `
    MATCH (p:Person {userId: $userId})-[:HAS_EVIDENCE]->(e1:EvidenceNode)
          -[c:CORROBORATES]->(e2:EvidenceNode)
    RETURN e1.id AS source,
           e2.id AS target,
           c.consistencyScore AS score,
           e1.sourceType AS sourceType,
           e2.sourceType AS targetType
    ORDER BY c.consistencyScore DESC
  `;

  return runQuery<{
    source: string;
    target: string;
    score: number;
    sourceType: string;
    targetType: string;
  }>(cypher, { userId });
}
