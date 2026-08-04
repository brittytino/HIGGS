"""
GraphWriterService — Layer 2 Neo4j Persistence
Writes Evidence, Skill, Competency nodes and their relationships.
All GNN scores are persisted to Neo4j so the genome survives restarts.
"""

import logging
from typing import Optional
from neo4j import AsyncGraphDatabase, AsyncDriver
from config import settings

logger = logging.getLogger("higgs.graph_writer")

# ─── Singleton driver ────────────────────────────────────────────────────────
_driver: Optional[AsyncDriver] = None


async def get_driver() -> AsyncDriver:
    """Return a shared async Neo4j driver, creating it on first call."""
    global _driver
    if _driver is None:
        _driver = AsyncGraphDatabase.driver(
            settings.NEO4J_URI,
            auth=(settings.NEO4J_USER, settings.NEO4J_PASSWORD),
        )
        logger.info("Neo4j driver initialised (singleton)")
    return _driver


async def close_driver() -> None:
    """Close the shared driver cleanly on shutdown."""
    global _driver
    if _driver is not None:
        await _driver.close()
        _driver = None
        logger.info("Neo4j driver closed")


# ─── Competency ← skill-category mapping ─────────────────────────────────────
# Maps each competency to the skill categories that feed into it.
COMPETENCY_SKILL_CATEGORY_MAP: dict[str, list[str]] = {
    "Technical_Depth":          ["Technical_Depth"],
    "Systems_Thinking":         ["Problem_Solving", "Technical_Depth"],
    "Problem_Solving":          ["Problem_Solving"],
    "Business_Thinking":        ["Business_Thinking"],
    "Communication":            ["Communication"],
    "Execution_Capability":     ["Execution_Capability"],
    "Learning_Adaptability":    ["Learning_Adaptability"],
    "Leadership_Collaboration": ["Leadership_Collaboration"],
}

HIGGS_COMPETENCIES = list(COMPETENCY_SKILL_CATEGORY_MAP.keys())


# ─── Schema bootstrap ─────────────────────────────────────────────────────────

async def create_indexes() -> None:
    """
    Create Neo4j uniqueness constraints on startup.
    IF NOT EXISTS makes this safe to call on every boot.
    """
    driver = await get_driver()
    constraints = [
        "CREATE CONSTRAINT person_userId IF NOT EXISTS FOR (p:Person) REQUIRE p.userId IS UNIQUE",
        "CREATE CONSTRAINT evidence_id IF NOT EXISTS FOR (e:EvidenceNode) REQUIRE e.id IS UNIQUE",
        "CREATE CONSTRAINT skill_ontologyRef IF NOT EXISTS FOR (s:SkillNode) REQUIRE s.ontologyRef IS UNIQUE",
        "CREATE CONSTRAINT competency_name IF NOT EXISTS FOR (c:CompetencyNode) REQUIRE c.competencyName IS UNIQUE",
        "CREATE CONSTRAINT benchmark_roleId IF NOT EXISTS FOR (b:RoleBenchmark) REQUIRE b.roleId IS UNIQUE",
    ]
    async with driver.session(database=settings.NEO4J_DATABASE) as session:
        for cypher in constraints:
            try:
                await session.run(cypher)
            except Exception as e:
                logger.debug(f"Constraint skipped (already exists): {e}")
    logger.info("Neo4j schema constraints verified")


# ─── GraphWriterService ───────────────────────────────────────────────────────

class GraphWriterService:
    """
    Writes extraction results and GNN genome scores into Neo4j.

    Graph schema:
        Person -[:HAS_EVIDENCE]->  EvidenceNode -[:DEMONSTRATES]-> SkillNode
        SkillNode      -[:CONTRIBUTES_TO]->  CompetencyNode
        Person         -[:HAS_COMPETENCY]->  CompetencyNode
    """

    async def write_evidence(self, user_id: str, extraction_result: dict) -> bool:
        """
        Write EvidenceNode + SkillNodes into Neo4j.
        Ensures CompetencyNodes exist and wires SkillNodes → CompetencyNodes.
        """
        evidence_id = extraction_result["evidenceRecordId"]
        base_confidence = extraction_result["baseConfidence"]
        skills = extraction_result.get("skills", [])

        logger.info(
            f"Writing evidence {evidence_id} for user {user_id} "
            f"({len(skills)} skills)"
        )

        try:
            driver = await get_driver()
            async with driver.session(database=settings.NEO4J_DATABASE) as session:

                # 1. Merge Person and EvidenceNode; connect them
                await session.run(
                    """
                    MERGE (p:Person {userId: $userId})
                    MERGE (e:EvidenceNode {id: $evidenceId})
                    SET e.baseConfidence = $baseConf,
                        e.processed      = true,
                        e.updatedAt      = datetime()
                    MERGE (p)-[:HAS_EVIDENCE]->(e)
                    """,
                    userId=user_id,
                    evidenceId=evidence_id,
                    baseConf=base_confidence,
                )

                # 2. Merge SkillNodes and DEMONSTRATES edges
                for skill in skills:
                    await session.run(
                        """
                        MATCH (e:EvidenceNode {id: $evidenceId})
                        MERGE (s:SkillNode {ontologyRef: $ontologyRef})
                        SET s.skillName = $skillName,
                            s.category  = $category
                        MERGE (e)-[r:DEMONSTRATES]->(s)
                        SET r.confidence = $demonstratedConf
                        """,
                        evidenceId=evidence_id,
                        ontologyRef=skill["ontologyRef"],
                        skillName=skill["skillName"],
                        category=skill["category"],
                        demonstratedConf=skill["demonstratedConfidence"],
                    )

                # 3. Ensure all CompetencyNodes exist; wire Skills → Competencies
                await self._wire_skills_to_competencies(session, skills)

            logger.info(f"Evidence {evidence_id} written to Neo4j successfully")
            return True

        except Exception as e:
            logger.error(f"Failed to write evidence {evidence_id}: {e}")
            return False

    async def _wire_skills_to_competencies(self, session, skills: list[dict]) -> None:
        """
        Ensure all 8 CompetencyNode stubs exist, then create CONTRIBUTES_TO
        edges from each SkillNode to its parent competency based on category.
        """
        for competency_name in HIGGS_COMPETENCIES:
            await session.run(
                """
                MERGE (c:CompetencyNode {competencyName: $name})
                ON CREATE SET c.gnnScore           = 0.0,
                              c.confidenceInterval  = 0.0,
                              c.version             = 0
                """,
                name=competency_name,
            )

        for skill in skills:
            category = skill.get("category", "")
            for competency_name, feed_categories in COMPETENCY_SKILL_CATEGORY_MAP.items():
                if category in feed_categories:
                    await session.run(
                        """
                        MATCH (s:SkillNode {ontologyRef: $ontologyRef})
                        MATCH (c:CompetencyNode {competencyName: $competencyName})
                        MERGE (s)-[:CONTRIBUTES_TO]->(c)
                        """,
                        ontologyRef=skill["ontologyRef"],
                        competencyName=competency_name,
                    )

    async def write_genome(self, user_id: str, competency_scores: list[dict]) -> bool:
        """
        Persist GNN competency scores to Neo4j CompetencyNodes and link
        them to the Person node via HAS_COMPETENCY edges.

        Each score dict: { competencyName, gnnScore, confidenceInterval, version }
        """
        logger.info(
            f"Persisting genome to Neo4j for user {user_id} "
            f"({len(competency_scores)} competencies)"
        )
        try:
            driver = await get_driver()
            async with driver.session(database=settings.NEO4J_DATABASE) as session:

                await session.run(
                    "MERGE (p:Person {userId: $userId})",
                    userId=user_id,
                )

                for score in competency_scores:
                    await session.run(
                        """
                        MATCH (p:Person {userId: $userId})
                        MERGE (c:CompetencyNode {competencyName: $competencyName})
                        SET c.gnnScore            = $gnnScore,
                            c.confidenceInterval   = $confidenceInterval,
                            c.version              = $version,
                            c.updatedAt            = datetime()
                        MERGE (p)-[:HAS_COMPETENCY]->(c)
                        """,
                        userId=user_id,
                        competencyName=score["competencyName"],
                        gnnScore=score["gnnScore"],
                        confidenceInterval=score["confidenceInterval"],
                        version=score["version"],
                    )

            logger.info(f"Genome persisted for user {user_id}")
            return True

        except Exception as e:
            logger.error(f"Failed to persist genome for user {user_id}: {e}")
            return False
