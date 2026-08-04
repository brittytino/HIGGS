"""
Layer 3 — Narration Router
Provides endpoints that call Claude to narrate pre-computed genome JSON.
The LLM is given locked JSON payload and is not allowed to generate scores.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Any
import logging

from services.narration_service import NarrationService
from services.gnn_service import GnnService

logger = logging.getLogger("higgs.narration_router")
router = APIRouter()

narration_service = NarrationService()
gnn_service = GnnService()


# ─── Request / Response Models ────────────────────────────────────────────────

class NarrateGenomeRequest(BaseModel):
    userId: str
    genome: Optional[dict[str, Any]] = None  # if not provided, fetched from GNN service


class NarrateCompetencyRequest(BaseModel):
    competencyName: str
    gnnScore: float
    confidenceInterval: float
    skillCount: Optional[int] = None
    evidenceCount: Optional[int] = None
    topSkills: Optional[list[str]] = None


class NarrationResponse(BaseModel):
    userId: Optional[str] = None
    competencyName: Optional[str] = None
    narration: str
    available: bool


# ─── Endpoints ────────────────────────────────────────────────────────────────

@router.post("/describe", response_model=NarrationResponse)
async def narrate_genome(request: NarrateGenomeRequest):
    """
    Layer 3: Generate a natural language explanation of a user's capability genome.
    Accepts the genome JSON directly, or fetches it from the GNN service if omitted.
    Claude is given the locked JSON and instructed to describe — not score.
    """
    genome = request.genome

    if genome is None:
        # Fetch the latest computed genome from the GNN service
        genome = await gnn_service.get_genome(request.userId)
        if genome is None:
            raise HTTPException(
                status_code=404,
                detail="No genome found for this user. Upload evidence and trigger recompute first.",
            )

    if not narration_service.available:
        return NarrationResponse(
            userId=request.userId,
            narration="Narration service unavailable — set ANTHROPIC_API_KEY in .env to enable Layer 3.",
            available=False,
        )

    try:
        # Ensure userId is in genome dict
        genome["userId"] = request.userId
        narration = narration_service.narrate_genome(genome)
        return NarrationResponse(
            userId=request.userId,
            narration=narration,
            available=True,
        )
    except Exception as e:
        logger.error(f"Narration failed for {request.userId}: {e}")
        raise HTTPException(status_code=500, detail=f"Narration failed: {str(e)}")


@router.post("/competency", response_model=NarrationResponse)
async def narrate_competency(request: NarrateCompetencyRequest):
    """
    Layer 3: Generate a 2–3 sentence explanation of a single competency node.
    Useful for the 'click to expand' behaviour in the Genome Dashboard.
    """
    if not narration_service.available:
        return NarrationResponse(
            competencyName=request.competencyName,
            narration="Narration service unavailable — set ANTHROPIC_API_KEY in .env to enable Layer 3.",
            available=False,
        )

    try:
        narration = narration_service.narrate_competency(request.model_dump())
        return NarrationResponse(
            competencyName=request.competencyName,
            narration=narration,
            available=True,
        )
    except Exception as e:
        logger.error(f"Competency narration failed: {e}")
        raise HTTPException(status_code=500, detail=f"Narration failed: {str(e)}")
