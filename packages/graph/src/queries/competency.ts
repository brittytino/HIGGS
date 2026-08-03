import { runWriteQuery, runQuery } from "../driver.js";






// ─── Competency Node Queries ──────────────────────────────────────────────────

export interface CompetencyGraphNode {
  id: string;
  competencyName: string;
  gnnScore: number;
  confidenceInterval: number;
  version: number;
  updatedAt: string;
}

/**
 * Upsert a CompetencyNode with GNN-computed scores.
 * Called by the GNN inference service after scoring.
 */
export async function upsertCompetencyNode(params: {
  userId: string;
  competencyName: string;
  gnnScore: number;
  confidenceInterval: number;
  version: number;
}): Promise<CompetencyGraphNode> {
  const cypher = `
    MATCH (p:Person {userId: $userId})
    MERGE (comp:CompetencyNode {competencyName: $competencyName, userId: $userId})
    ON CREATE SET
      comp.id                 = randomUUID(),
      comp.competencyName     = $competencyName,
      comp.userId             = $userId,
      comp.gnnScore           = $gnnScore,
      comp.confidenceInterval = $confidenceInterval,
      comp.version            = $version,
      comp.updatedAt          = datetime()
    ON MATCH SET
      comp.gnnScore           = $gnnScore,
      comp.confidenceInterval = $confidenceInterval,
      comp.version            = $version,
      comp.updatedAt          = datetime()
    MERGE (p)-[:HAS_COMPETENCY]->(comp)
    RETURN comp
  `;

  const results = await runWriteQuery<{ comp: CompetencyGraphNode }>(
    cypher,
    params
  );
  return results[0].comp;
}

/**
 * Link SkillNodes to CompetencyNodes based on the HIGGS ontology.
 */
export async function linkSkillsToCompetencies(params: {
  skillOntologyRef: string;
  competencyName: string;
  weight: number;
}): Promise<void> {
  const cypher = `
    MATCH (s:SkillNode {ontologyRef: $skillOntologyRef})
    MATCH (comp:CompetencyNode {competencyName: $competencyName})
    MERGE (s)-[r:CONTRIBUTES_TO]->(comp)
    SET r.weight    = $weight,
        r.updatedAt = datetime()
  `;

  await runWriteQuery(cypher, params);
}

/**
 * Get the capability genome for a user — all competency nodes with their GNN scores.
 */
export async function getCapabilityGenome(userId: string): Promise<
  Array<{
    competency: CompetencyGraphNode;
    skillCount: number;
    evidenceCount: number;
  }>
> {
  const cypher = `
    MATCH (p:Person {userId: $userId})-[:HAS_COMPETENCY]->(comp:CompetencyNode)
    OPTIONAL MATCH (comp)<-[:CONTRIBUTES_TO]-(s:SkillNode)
    OPTIONAL MATCH (s)<-[:DEMONSTRATES]-(e:EvidenceNode)
    RETURN comp,
           count(DISTINCT s) AS skillCount,
           count(DISTINCT e) AS evidenceCount
    ORDER BY comp.gnnScore DESC
  `;

  const results = await runQuery<{
    comp: CompetencyGraphNode;
    skillCount: number;
    evidenceCount: number;
  }>(cypher, { userId });

  return results.map(r => ({
    competency: r.comp,
    skillCount: r.skillCount,
    evidenceCount: r.evidenceCount,
  }));
}

/**
 * Compare a user's competency genome against a role benchmark.
 */
export async function computeBenchmarkGaps(params: {
  userId: string;
  benchmarkTargets: Array<{ competencyName: string; targetScore: number; weight: number }>;
}): Promise<
  Array<{
    competencyName: string;
    currentScore: number;
    targetScore: number;
    gapScore: number;
  }>
> {
  const cypher = `
    MATCH (p:Person {userId: $userId})-[:HAS_COMPETENCY]->(comp:CompetencyNode)
    RETURN comp.competencyName AS competencyName, comp.gnnScore AS currentScore
  `;

  const currentScores = await runQuery<{
    competencyName: string;
    currentScore: number;
  }>(cypher, { userId: params.userId });

  const scoreMap = new Map(
    currentScores.map((r) => [r.competencyName, r.currentScore])
  );

  return params.benchmarkTargets.map((target) => {
    const currentScore = scoreMap.get(target.competencyName) ?? 0;
    return {
      competencyName: target.competencyName,
      currentScore,
      targetScore: target.targetScore,
      gapScore: currentScore - target.targetScore,
    };
  });
}
