"""
Layer 3 — Narration & Recommendations Router
Provides endpoints that call Google Gemini API to narrate pre-computed genome JSON
and generate personalized recommended actions, development roadmap phases, and AI insights.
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


class NarrateBenchmarkRequest(BaseModel):
    userId: str
    roleCategory: str
    overallFitScore: float
    gaps: list[dict[str, Any]]
    genome: Optional[dict[str, Any]] = None


class GenerateRecommendationsRequest(BaseModel):
    userId: str
    roleCategory: str
    ocr_details: Optional[list[str]] = None
    gaps: Optional[list[dict[str, Any]]] = None
    genome: Optional[dict[str, Any]] = None


class NarrationResponse(BaseModel):
    userId: Optional[str] = None
    competencyName: Optional[str] = None
    narration: str
    available: bool


# ─── Endpoints ────────────────────────────────────────────────────────────────

@router.post("/describe", response_model=NarrationResponse)
async def narrate_genome(request: NarrateGenomeRequest):
    """
    Layer 3: Generate a natural language explanation of a user's capability genome using Gemini API.
    """
    genome = request.genome

    if genome is None:
        genome = await gnn_service.get_genome(request.userId)
        if genome is None:
            raise HTTPException(
                status_code=404,
                detail="No genome found for this user. Upload evidence and trigger recompute first.",
            )

    try:
        genome["userId"] = request.userId
        narration = narration_service.narrate_genome(genome)
        return NarrationResponse(
            userId=request.userId,
            narration=narration,
            available=narration_service.available,
        )
    except Exception as e:
        logger.error(f"Narration failed for {request.userId}: {e}")
        raise HTTPException(status_code=500, detail=f"Narration failed: {str(e)}")


@router.post("/competency", response_model=NarrationResponse)
async def narrate_competency(request: NarrateCompetencyRequest):
    """
    Layer 3: Generate a 2–3 sentence explanation of a single competency node using Gemini API.
    """
    try:
        narration = narration_service.narrate_competency(request.model_dump())
        return NarrationResponse(
            competencyName=request.competencyName,
            narration=narration,
            available=narration_service.available,
        )
    except Exception as e:
        logger.error(f"Competency narration failed: {e}")
        raise HTTPException(status_code=500, detail=f"Narration failed: {str(e)}")


@router.post("/benchmark", response_model=dict)
async def narrate_benchmark(request: NarrateBenchmarkRequest):
    """
    Layer 3: Generate an executive summary of candidate benchmark fit using Gemini API.
    """
    try:
        narrative = narration_service.narrate_benchmark(request.model_dump())
        return {"narrative": narrative, "available": narration_service.available}
    except Exception as e:
        logger.error(f"Benchmark narration failed: {e}")
        raise HTTPException(status_code=500, detail=f"Benchmark narration failed: {str(e)}")


@router.post("/recommendations", response_model=dict)
async def generate_recommendations(request: GenerateRecommendationsRequest):
    """
    Layer 3: Generate personalized recommended actions, 4-phase development roadmap, and AI insight
    using Google Gemini API based on details extracted from OCR, genome metrics, and target role gaps.
    """
    try:
        recs = narration_service.generate_recommendations(request.model_dump())
        return {"recommendations": recs, "available": narration_service.available}
    except Exception as e:
        logger.error(f"Recommendations generation failed: {e}")
        raise HTTPException(status_code=500, detail=f"Recommendations generation failed: {str(e)}")
