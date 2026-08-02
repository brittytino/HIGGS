import logging
from neo4j import AsyncGraphDatabase
from config import settings

logger = logging.getLogger("helix.graph_writer")

class GraphWriterService:
    """
    Service for writing L2 ingestion data to Neo4j.
    Connects extracted skills and evidence to the user graph.
    """
    def __init__(self):
        self.uri = settings.NEO4J_URI
        self.user = settings.NEO4J_USER
        self.password = settings.NEO4J_PASSWORD
        self.database = settings.NEO4J_DATABASE

    async def write_evidence(self, user_id: str, extraction_result: dict) -> bool:
        """
        Writes an EvidenceNode and connects it to SkillNodes in Neo4j.
        """
        evidence_id = extraction_result["evidenceRecordId"]
        base_confidence = extraction_result["baseConfidence"]
        skills = extraction_result.get("skills", [])
        
        logger.info(f"Writing evidence {evidence_id} to graph for user {user_id}")
        
        try:
            driver = AsyncGraphDatabase.driver(self.uri, auth=(self.user, self.password))
            
            async with driver.session(database=self.database) as session:
                # 1. Create or merge Person node and Evidence node
                await session.run("""
                    MERGE (p:Person {userId: $userId})
                    MERGE (e:EvidenceNode {id: $evidenceId})
                    SET e.baseConfidence = $baseConf,
                        e.processed = true
                    MERGE (p)-[:HAS_EVIDENCE]->(e)
                """, userId=user_id, evidenceId=evidence_id, baseConf=base_confidence)
                
                # 2. Map skills
                for skill in skills:
                    await session.run("""
                        MATCH (e:EvidenceNode {id: $evidenceId})
                        MERGE (s:SkillNode {ontologyRef: $ontologyRef})
                        SET s.skillName = $skillName,
                            s.category = $category
                        MERGE (e)-[r:DEMONSTRATES]->(s)
                        SET r.confidence = $demonstratedConf
                    """, 
                        evidenceId=evidence_id,
                        ontologyRef=skill["ontologyRef"],
                        skillName=skill["skillName"],
                        category=skill["category"],
                        demonstratedConf=skill["demonstratedConfidence"]
                    )
                    
            await driver.close()
            return True
        except Exception as e:
            logger.error(f"Failed to write evidence to Neo4j: {str(e)}")
            return False
