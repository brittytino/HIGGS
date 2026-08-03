import { runWriteQuery } from "./driver";

/**
 * Creates Neo4j uniqueness constraints and indexes for the HIGGS knowledge graph.
 * Safe to run multiple times — uses IF NOT EXISTS.
 * Call this at application startup before processing any evidence.
 */
export async function initGraphConstraints(): Promise<void> {
  const constraints = [
    // ─── Uniqueness Constraints ──────────────────────────────────────────────

    // Each person node maps to exactly one user
    `CREATE CONSTRAINT person_userId_unique IF NOT EXISTS
     FOR (p:Person) REQUIRE p.userId IS UNIQUE`,

    // Evidence nodes are keyed by their Postgres EvidenceRecord ID
    `CREATE CONSTRAINT evidence_id_unique IF NOT EXISTS
     FOR (e:EvidenceNode) REQUIRE e.id IS UNIQUE`,

    // Skills are uniquely identified by their ontology reference
    `CREATE CONSTRAINT skill_ontologyRef_unique IF NOT EXISTS
     FOR (s:SkillNode) REQUIRE s.ontologyRef IS UNIQUE`,

    // ─── Indexes ─────────────────────────────────────────────────────────────

    // Competency lookups by user (most frequent query: "give me all competencies for user X")
    `CREATE INDEX competency_userId IF NOT EXISTS
     FOR (c:CompetencyNode) ON (c.userId)`,

    // Competency lookups by name (for benchmark gap computation)
    `CREATE INDEX competency_name IF NOT EXISTS
     FOR (c:CompetencyNode) ON (c.competencyName)`,

    // Evidence lookups by source type (for filtering by GitHub/cert/resume)
    `CREATE INDEX evidence_sourceType IF NOT EXISTS
     FOR (e:EvidenceNode) ON (e.sourceType)`,

    // Evidence lookups by capture time (for timeline scrubbing)
    `CREATE INDEX evidence_capturedAt IF NOT EXISTS
     FOR (e:EvidenceNode) ON (e.capturedAt)`,

    // Skill category index (for grouping skills by competency domain)
    `CREATE INDEX skill_category IF NOT EXISTS
     FOR (s:SkillNode) ON (s.category)`,
  ];

  for (const cypher of constraints) {
    try {
      await runWriteQuery(cypher);
    } catch (err) {
      // Constraints may already exist in a pre-populated DB — log but don't throw
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes("already exists") && !msg.includes("An equivalent index already exists")) {
        console.warn(`[Graph] Constraint/index warning: ${msg}`);
      }
    }
  }

  console.log("✅ Neo4j constraints and indexes initialized");
}
