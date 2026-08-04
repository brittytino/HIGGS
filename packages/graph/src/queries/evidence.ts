import { runWriteQuery, runQuery } from "../driver.js";






// ─── Evidence Node Queries ────────────────────────────────────────────────────

export interface EvidenceGraphNode {
  id: string;
  sourceType: string;
  cloudinaryPublicId: string | null;
  baseConfidence: number;
  capturedAt: string;
  extractedFeatures: Record<string, unknown>;
}

/**
 * Create an EvidenceNode in the graph and link it to the Person node.
 * Idempotent: safe to call multiple times with the same evidenceRecordId
 * (e.g. on Bull job retries). Uses MERGE so concurrent writes are handled;
 * if a Neo4j constraint violation still fires (rare race condition between
 * two concurrent transactions), falls back to MATCH + SET on the existing node.
 */
export async function createEvidenceNode(params: {
  userId: string;
  evidenceRecordId: string;
  sourceType: string;
  cloudinaryPublicId?: string;
  baseConfidence: number;
  extractedFeatures?: Record<string, unknown>;
}): Promise<EvidenceGraphNode> {
  const cypher = `
    MERGE (p:Person {userId: $userId})
    MERGE (e:EvidenceNode {id: $evidenceRecordId})
    ON CREATE SET
      e.sourceType         = $sourceType,
      e.cloudinaryPublicId = $cloudinaryPublicId,
      e.baseConfidence     = $baseConfidence,
      e.capturedAt         = datetime(),
      e.extractedFeatures  = $extractedFeatures
    ON MATCH SET
      e.sourceType         = $sourceType,
      e.cloudinaryPublicId = $cloudinaryPublicId,
      e.baseConfidence     = $baseConfidence,
      e.extractedFeatures  = $extractedFeatures
    MERGE (p)-[:HAS_EVIDENCE]->(e)
    RETURN e
  `;

  const queryParams = {
    userId: params.userId,
    evidenceRecordId: params.evidenceRecordId,
    sourceType: params.sourceType,
    cloudinaryPublicId: params.cloudinaryPublicId ?? null,
    baseConfidence: params.baseConfidence,
    extractedFeatures: JSON.stringify(params.extractedFeatures ?? {}),
  };

  try {
    const results = await runWriteQuery<{ e: EvidenceGraphNode }>(cypher, queryParams);
    return results[0].e;
  } catch (err) {
    // Neo4j throws ConstraintValidationFailed when two concurrent transactions
    // both try to MERGE the same unique node (e.g. Bull retrying a job while
    // the first attempt is still in-flight). The node already exists — treat
    // this as a no-op and return the existing node by falling back to MATCH.
    const errMsg = err instanceof Error ? err.message : String(err);
    const isConstraintError =
      errMsg.includes("already exists") ||
      errMsg.includes("ConstraintValidationFailed") ||
      errMsg.includes("Node(");

    if (isConstraintError) {
      const fallback = `
        MATCH (p:Person {userId: $userId})
        MATCH (e:EvidenceNode {id: $evidenceRecordId})
        SET
          e.sourceType         = $sourceType,
          e.cloudinaryPublicId = $cloudinaryPublicId,
          e.baseConfidence     = $baseConfidence,
          e.extractedFeatures  = $extractedFeatures
        MERGE (p)-[:HAS_EVIDENCE]->(e)
        RETURN e
      `;
      const results = await runWriteQuery<{ e: EvidenceGraphNode }>(fallback, queryParams);
      return results[0].e;
    }

    throw err;
  }
}


/**
 * Link an EvidenceNode to SkillNodes it demonstrates.
 * Creates SkillNodes if they don't exist (MERGE).
 */
export async function linkEvidenceToSkills(params: {
  evidenceNodeId: string;
  skills: Array<{
    skillName: string;
    ontologyRef: string;
    category: string;
    demonstratedConfidence: number;
  }>;
}): Promise<void> {
  const cypher = `
    MATCH (e:EvidenceNode {id: $evidenceNodeId})
    UNWIND $skills AS skill
    MERGE (s:SkillNode {ontologyRef: skill.ontologyRef})
    ON CREATE SET
      s.id         = randomUUID(),
      s.skillName  = skill.skillName,
      s.ontologyRef = skill.ontologyRef,
      s.category   = skill.category
    MERGE (e)-[d:DEMONSTRATES]->(s)
    SET d.confidence = skill.demonstratedConfidence,
        d.updatedAt  = datetime()
  `;

  await runWriteQuery(cypher, {
    evidenceNodeId: params.evidenceNodeId,
    skills: params.skills,
  });
}

/**
 * Add a corroboration edge between two EvidenceNodes.
 * Called by the Cross-Evidence Consistency Engine.
 */
export async function addCorroborationEdge(params: {
  sourceEvidenceId: string;
  targetEvidenceId: string;
  consistencyScore: number;
}): Promise<void> {
  const cypher = `
    MATCH (a:EvidenceNode {id: $sourceEvidenceId})
    MATCH (b:EvidenceNode {id: $targetEvidenceId})
    MERGE (a)-[c:CORROBORATES]->(b)
    SET c.consistencyScore = $consistencyScore,
        c.updatedAt        = datetime()
  `;

  await runWriteQuery(cypher, params);
}

/**
 * Get all EvidenceNodes for a user.
 */
export async function getEvidenceForUser(
  userId: string
): Promise<EvidenceGraphNode[]> {
  const cypher = `
    MATCH (p:Person {userId: $userId})-[:HAS_EVIDENCE]->(e:EvidenceNode)
    RETURN e
    ORDER BY e.capturedAt DESC
  `;

  const results = await runQuery<{ e: EvidenceGraphNode }>(cypher, { userId });
  return results.map((r) => r.e);
}
