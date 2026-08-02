"""
Layer 2 — GNN Scoring Router
Receives userId, reads the knowledge graph, runs GNN, writes competency scores.
Phase 1: stub scoring with deterministic heuristics.
Phase 2: PyTorch Geometric GNN model.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import logging

from services.gnn_service import GnnService

logger = logging.getLogger("helix.gnn")
router = APIRouter()
gnn_service = GnnService()


# ─── Request / Response Models ────────────────────────────────────────────────

class RecomputeRequest(BaseModel):
    userId: str


class CompetencyScore(BaseModel):
    competencyName: str
    gnnScore: float
    confidenceInterval: float
    version: int


class GenomeResponse(BaseModel):
    userId: str
    version: int
    competencies: list[CompetencyScore]
    overallConfidence: float
    isStub: bool = True  # False in Phase 2 when real GNN is active


# ─── Endpoints ────────────────────────────────────────────────────────────────

@router.post("/recompute")
async def recompute_genome(request: RecomputeRequest):
    """
    Layer 2: Trigger GNN recomputation for a user.
    Reads all evidence nodes, runs GNN, writes competency scores back to Neo4j.
    """
    logger.info(f"Recomputing genome for user {request.userId}")
    try:
        result = await gnn_service.recompute(request.userId)
        return {"status": "recomputed", "userId": request.userId, "version": result["version"]}
    except Exception as e:
        logger.error(f"GNN recompute failed for {request.userId}: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/genome/{user_id}", response_model=GenomeResponse)
async def get_genome(user_id: str):
    """
    Get the current capability genome for a user.
    """
    try:
        genome = await gnn_service.get_genome(user_id)
        if not genome:
            raise HTTPException(status_code=404, detail="Genome not found. Upload evidence first.")
        return genome
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
