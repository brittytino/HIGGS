"""
GNN Service — Layer 2 of the CIM.
Fetches the real evidence subgraph from Neo4j, builds node feature tensors
and an edge index from actual graph relationships, runs GNN inference,
and writes computed competency scores back to Neo4j via GraphWriterService.
"""

import logging
from config import settings
from services.graph_writer import GraphWriterService

logger = logging.getLogger("higgs.gnn_service")

# ─── HIGGS competency taxonomy ────────────────────────────────────────────────
HIGGS_COMPETENCIES = [
    "Technical_Depth",
    "Systems_Thinking",
    "Problem_Solving",
    "Business_Thinking",
    "Communication",
    "Execution_Capability",
    "Learning_Adaptability",
    "Leadership_Collaboration",
]

# Source type → integer encoding for node feature vector
SOURCE_TYPE_ENCODING: dict[str, int] = {
    "GITHUB":          0,
    "CERTIFICATION":   1,
    "CLOUDINARY_FILE": 2,
    "PROJECT_DOC":     3,
    "EXPERIENCE":      4,
}

# Category → integer encoding for skill node features
CATEGORY_ENCODING: dict[str, int] = {
    "Technical_Depth":          0,
    "Execution_Capability":     1,
    "Problem_Solving":          2,
    "Learning_Adaptability":    3,
    "Communication":            4,
    "Business_Thinking":        5,
    "Leadership_Collaboration": 6,
    "Systems_Thinking":         7,
}

NUM_NODE_FEATURES = 16  # Must match CompetencyGNN.feature_dim

# ─── Optional PyTorch import ─────────────────────────────────────────────────
try:
    import torch
    from services.gnn import CompetencyGNN
    _TORCH_AVAILABLE = True
except Exception:
    torch = None
    CompetencyGNN = None
    _TORCH_AVAILABLE = False


class GnnService:
    """
    Layer 2: Runs GNN inference over a user's real evidence subgraph.
    Falls back to weighted heuristic scoring if PyTorch is unavailable.
    """

    def __init__(self):
        self._genome_cache: dict[str, dict] = {}
        self._version_counter: dict[str, int] = {}
        self._graph_writer = GraphWriterService()

        # Initialise PyTorch GNN model
        if _TORCH_AVAILABLE:
            logger.info("Initialising CompetencyGNN PyTorch model")
            try:
                self.model = CompetencyGNN(hidden_dim=64)
                self.model.eval()
                logger.info("CompetencyGNN ready for inference")
            except Exception as e:
                logger.warning(f"Could not initialise GNN model: {e}")
                self.model = None
        else:
            logger.warning("PyTorch not available — GNN will use heuristic scoring")
            self.model = None

    # ─── Public API ──────────────────────────────────────────────────────────

    async def recompute(self, user_id: str) -> dict:
        """
        Full pipeline:
        1. Fetch real evidence subgraph from Neo4j
        2. Build node feature tensors + edge index from graph data
        3. Run GNN forward pass (or heuristic fallback)
        4. Persist computed scores to Neo4j
        5. Cache and return genome
        """
        subgraph = await self._fetch_subgraph(user_id)
        scores = self._score_subgraph(subgraph)

        version = self._version_counter.get(user_id, 0) + 1
        self._version_counter[user_id] = version

        # Stamp version on each score
        for s in scores:
            s["version"] = version

        genome = {
            "userId": user_id,
            "version": version,
            "competencies": scores,
            "overallConfidence": round(
                sum(s["confidenceInterval"] for s in scores) / max(len(scores), 1), 3
            ),
            "isStub": self.model is None,
        }
        self._genome_cache[user_id] = genome

        # Persist scores to Neo4j (non-blocking on failure)
        await self._graph_writer.write_genome(user_id, scores)

        return genome

    async def get_genome(self, user_id: str) -> dict | None:
        if user_id in self._genome_cache:
            return self._genome_cache[user_id]
        try:
            return await self.recompute(user_id)
        except Exception as e:
            logger.error(f"Failed to get genome for {user_id}: {e}")
            return None

    # ─── Neo4j Subgraph Fetch ────────────────────────────────────────────────

    async def _fetch_subgraph(self, user_id: str) -> dict:
        """
        Pull the full Person → Evidence → Skill → Competency subgraph from Neo4j.
        Returns a structured dict with nodes and edges for tensor construction.
        """
        subgraph = {
            "evidence_nodes": [],   # [{id, sourceType, baseConfidence}]
            "skill_nodes": [],      # [{ontologyRef, category, confidence}]
            "competency_nodes": [], # [{competencyName}]
            "evidence_skill_edges": [],  # [(evidence_idx, skill_idx)]
        }

        try:
            from services.graph_writer import get_driver
            driver = await get_driver()
            async with driver.session(database=settings.NEO4J_DATABASE) as session:

                # 1. Evidence nodes for this user
                ev_result = await session.run(
                    """
                    MATCH (p:Person {userId: $userId})-[:HAS_EVIDENCE]->(e:EvidenceNode)
                    RETURN e.id AS id,
                           e.sourceType AS sourceType,
                           e.baseConfidence AS baseConfidence
                    """,
                    userId=user_id,
                )
                subgraph["evidence_nodes"] = [
                    {
                        "id": r["id"],
                        "sourceType": r["sourceType"] or "UNKNOWN",
                        "baseConfidence": float(r["baseConfidence"] or 0.5),
                    }
                    for r in await ev_result.data()
                ]

                # 2. Skill nodes connected to this user's evidence
                sk_result = await session.run(
                    """
                    MATCH (p:Person {userId: $userId})-[:HAS_EVIDENCE]->(e:EvidenceNode)
                          -[r:DEMONSTRATES]->(s:SkillNode)
                    RETURN e.id AS evidenceId,
                           s.ontologyRef AS ontologyRef,
                           s.category AS category,
                           r.confidence AS confidence
                    """,
                    userId=user_id,
                )
                skill_edges_raw = await sk_result.data()
                # Deduplicate skill nodes
                seen_skills: dict[str, int] = {}
                for row in skill_edges_raw:
                    ref = row["ontologyRef"]
                    if ref not in seen_skills:
                        seen_skills[ref] = len(subgraph["skill_nodes"])
                        subgraph["skill_nodes"].append({
                            "ontologyRef": ref,
                            "category": row["category"] or "Technical_Depth",
                            "confidence": float(row["confidence"] or 0.5),
                        })

                # Build evidence→skill edges using node indices
                evidence_idx = {n["id"]: i for i, n in enumerate(subgraph["evidence_nodes"])}
                for row in skill_edges_raw:
                    ev_i = evidence_idx.get(row["evidenceId"])
                    sk_i = seen_skills.get(row["ontologyRef"])
                    if ev_i is not None and sk_i is not None:
                        subgraph["evidence_skill_edges"].append((ev_i, sk_i))

                # 3. All 8 CompetencyNodes (may not all be connected yet)
                subgraph["competency_nodes"] = [
                    {"competencyName": name} for name in HIGGS_COMPETENCIES
                ]

        except Exception as e:
            logger.warning(f"Neo4j subgraph fetch failed ({e}) — using empty graph")

        logger.info(
            f"Subgraph for {user_id}: "
            f"{len(subgraph['evidence_nodes'])} evidence, "
            f"{len(subgraph['skill_nodes'])} skills"
        )
        return subgraph

    # ─── Score the subgraph ───────────────────────────────────────────────────

    def _score_subgraph(self, subgraph: dict) -> list[dict]:
        """Route to GNN or heuristic scorer based on availability."""
        if _TORCH_AVAILABLE and self.model is not None:
            try:
                return self._run_gnn(subgraph)
            except Exception as e:
                logger.warning(f"GNN forward pass failed ({e}) — falling back to heuristic")

        return self._heuristic_score(subgraph)

    # ─── PyTorch GNN Inference ────────────────────────────────────────────────

    def _run_gnn(self, subgraph: dict) -> list[dict]:
        """
        Build real node feature tensors and edge index from the Neo4j subgraph,
        run the CompetencyGNN forward pass, and map output to competency scores.

        Node layout (contiguous):
          [evidence_nodes | skill_nodes | competency_nodes]
        """
        ev_nodes = subgraph["evidence_nodes"]
        sk_nodes = subgraph["skill_nodes"]
        comp_nodes = subgraph["competency_nodes"]

        n_ev   = len(ev_nodes)
        n_sk   = len(sk_nodes)
        n_comp = len(comp_nodes)
        n_total = n_ev + n_sk + n_comp

        # Ensure at least one node
        if n_total == 0:
            return self._heuristic_score(subgraph)

        # ── Build node feature matrix [n_total, NUM_NODE_FEATURES] ─────────
        features = torch.zeros((n_total, NUM_NODE_FEATURES))

        # Evidence nodes: [one-hot source type (5) | baseConfidence (1) | zeros]
        for i, ev in enumerate(ev_nodes):
            enc = SOURCE_TYPE_ENCODING.get(ev["sourceType"], 5)
            if enc < 5:
                features[i, enc] = 1.0
            features[i, 5] = ev["baseConfidence"]

        ev_offset = n_ev

        # Skill nodes: [category one-hot (8) | skill confidence (1) | zeros]
        for j, sk in enumerate(sk_nodes):
            cat_enc = CATEGORY_ENCODING.get(sk["category"], 7)
            features[ev_offset + j, cat_enc] = 1.0
            features[ev_offset + j, 8] = sk["confidence"]

        comp_offset = n_ev + n_sk

        # Competency nodes: [competency index (1) | zeros]
        for k in range(n_comp):
            features[comp_offset + k, 0] = float(k) / max(n_comp, 1)

        # ── Build edge index ────────────────────────────────────────────────
        edge_pairs: list[tuple[int, int]] = []

        # Evidence → Skill edges (from Neo4j DEMONSTRATES relationships)
        for ev_i, sk_i in subgraph["evidence_skill_edges"]:
            edge_pairs.append((ev_i, ev_offset + sk_i))
            edge_pairs.append((ev_offset + sk_i, ev_i))  # bidirectional

        # Skill → Competency edges (based on category mapping)
        from services.graph_writer import COMPETENCY_SKILL_CATEGORY_MAP
        for j, sk in enumerate(sk_nodes):
            cat = sk["category"]
            for k, comp in enumerate(comp_nodes):
                comp_cats = COMPETENCY_SKILL_CATEGORY_MAP.get(comp["competencyName"], [])
                if cat in comp_cats:
                    edge_pairs.append((ev_offset + j, comp_offset + k))

        if edge_pairs:
            edge_index = torch.tensor(edge_pairs, dtype=torch.long).T  # [2, num_edges]
        else:
            # Isolated graph — no edges
            edge_index = torch.zeros((2, 0), dtype=torch.long)

        # ── Forward pass ────────────────────────────────────────────────────
        with torch.no_grad():
            preds = self.model(features, edge_index)   # [n_total, 1]

        comp_preds = preds[comp_offset:comp_offset + n_comp].squeeze(-1).tolist()

        # ── Build score list ────────────────────────────────────────────────
        # Confidence grows with graph density (more nodes + edges = more confidence)
        graph_density = len(edge_pairs) / max(n_total, 1)
        confidence = round(min(0.25 + graph_density * 0.15 + n_ev * 0.05, 0.95), 3)

        scores = []
        for k, competency in enumerate(HIGGS_COMPETENCIES):
            raw = float(comp_preds[k]) if k < len(comp_preds) else 0.5
            scores.append({
                "competencyName": competency,
                "gnnScore":        round(min(raw * 100, 95), 1),
                "confidenceInterval": confidence,
                "version": 0,  # stamped by caller
            })
        return scores

    # ─── Heuristic Fallback ───────────────────────────────────────────────────

    def _heuristic_score(self, subgraph: dict) -> list[dict]:
        """
        Deterministic weighted score when PyTorch is unavailable.
        Uses evidence type counts and skill category distribution.
        """
        ev_nodes = subgraph["evidence_nodes"]
        sk_nodes = subgraph["skill_nodes"]

        # Count evidence by type
        ev_type_counts: dict[str, int] = {}
        for ev in ev_nodes:
            t = ev["sourceType"]
            ev_type_counts[t] = ev_type_counts.get(t, 0) + 1

        # Evidence type weights per competency
        WEIGHTS: dict[str, dict[str, float]] = {
            "Technical_Depth":          {"GITHUB": 0.5, "CERTIFICATION": 0.3, "PROJECT_DOC": 0.1, "CLOUDINARY_FILE": 0.05, "EXPERIENCE": 0.05},
            "Systems_Thinking":         {"PROJECT_DOC": 0.4, "GITHUB": 0.3, "EXPERIENCE": 0.2, "CERTIFICATION": 0.1, "CLOUDINARY_FILE": 0.0},
            "Problem_Solving":          {"GITHUB": 0.4, "PROJECT_DOC": 0.35, "EXPERIENCE": 0.15, "CERTIFICATION": 0.1, "CLOUDINARY_FILE": 0.0},
            "Business_Thinking":        {"EXPERIENCE": 0.4, "PROJECT_DOC": 0.35, "CLOUDINARY_FILE": 0.1, "CERTIFICATION": 0.15, "GITHUB": 0.0},
            "Communication":            {"CLOUDINARY_FILE": 0.35, "PROJECT_DOC": 0.35, "EXPERIENCE": 0.2, "GITHUB": 0.1, "CERTIFICATION": 0.0},
            "Execution_Capability":     {"GITHUB": 0.45, "EXPERIENCE": 0.35, "PROJECT_DOC": 0.1, "CERTIFICATION": 0.1, "CLOUDINARY_FILE": 0.0},
            "Learning_Adaptability":    {"CERTIFICATION": 0.4, "GITHUB": 0.3, "PROJECT_DOC": 0.2, "EXPERIENCE": 0.1, "CLOUDINARY_FILE": 0.0},
            "Leadership_Collaboration": {"EXPERIENCE": 0.5, "PROJECT_DOC": 0.2, "CLOUDINARY_FILE": 0.15, "GITHUB": 0.15, "CERTIFICATION": 0.0},
        }

        total_evidence = sum(ev_type_counts.values()) or 1
        confidence = round(min(0.2 + total_evidence * 0.06, 0.85), 3)

        scores = []
        for competency in HIGGS_COMPETENCIES:
            weights = WEIGHTS.get(competency, {})
            raw = sum(
                weights.get(ev_type, 0) * (count / total_evidence)
                for ev_type, count in ev_type_counts.items()
            )
            # Normalise to 0–85 range for heuristic (GNN would push higher)
            gnn_score = round(min(raw * 85, 85), 1)
            scores.append({
                "competencyName":    competency,
                "gnnScore":          gnn_score,
                "confidenceInterval": confidence,
                "version": 0,
            })
        return scores
