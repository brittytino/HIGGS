import { runQuery, runWriteQuery } from "../driver.js";






// ─── Person Queries ───────────────────────────────────────────────────────────

export interface PersonNode {
  id: string;
  userId: string;
  mode: string;
  createdAt: string;
}

/**
 * Upsert a Person node in the knowledge graph.
 * Called when a new user is created or their mode changes.
 */
export async function upsertPerson(params: {
  userId: string;
  mode: string;
}): Promise<PersonNode> {
  const cypher = `
    MERGE (p:Person {userId: $userId})
    ON CREATE SET
      p.id        = randomUUID(),
      p.userId    = $userId,
      p.mode      = $mode,
      p.createdAt = datetime()
    ON MATCH SET
      p.mode      = $mode,
      p.updatedAt = datetime()
    RETURN p
  `;

  const results = await runWriteQuery<{ p: PersonNode }>(cypher, params);
  return results[0].p;
}

/**
 * Get a Person node by userId.
 */
export async function getPersonByUserId(
  userId: string
): Promise<PersonNode | null> {
  const cypher = `MATCH (p:Person {userId: $userId}) RETURN p`;
  const results = await runQuery<{ p: PersonNode }>(cypher, { userId });
  return results[0]?.p ?? null;
}

/**
 * Get the full evidence graph for a person, including connected skills and competencies.
 */
export async function getPersonEvidenceGraph(userId: string) {
  const cypher = `
    MATCH (p:Person {userId: $userId})
    OPTIONAL MATCH (p)-[:HAS_EVIDENCE]->(e:EvidenceNode)
    OPTIONAL MATCH (e)-[d:DEMONSTRATES]->(s:SkillNode)
    OPTIONAL MATCH (s)-[c:CONTRIBUTES_TO]->(comp:CompetencyNode)
    RETURN p, 
           collect(DISTINCT e)    AS evidence, 
           collect(DISTINCT s)    AS skills, 
           collect(DISTINCT comp) AS competencies,
           collect(DISTINCT d)    AS demonstratesRels,
           collect(DISTINCT c)    AS contributesToRels
  `;

  const results = await runQuery(cypher, { userId });
  return results[0] ?? null;
}
