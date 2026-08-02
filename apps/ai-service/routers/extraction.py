"""
Layer 1 — Evidence Extraction Router
Receives evidence from NestJS API and extracts features.
Phase 1: stub responses with deterministic logic.
Phase 2: replace stubs with real NER, OCR, embedding models.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Any
import logging

from services.extraction_service import ExtractionService
from services.graph_writer import GraphWriterService

logger = logging.getLogger("higgs.extraction")
router = APIRouter()
extraction_service = ExtractionService()
graph_writer = GraphWriterService()


# ─── Request / Response Models ────────────────────────────────────────────────

class ExtractEvidenceRequest(BaseModel):
    evidenceRecordId: str
    sourceType: str  # CLOUDINARY_FILE | GITHUB | PROJECT_DOC | CERTIFICATION | EXPERIENCE
    cloudinaryId: Optional[str] = None
    userId: str
    metadata: Optional[dict[str, Any]] = None


class SkillExtraction(BaseModel):
    skillName: str
    ontologyRef: str
    category: str
    demonstratedConfidence: float


class ExtractionResult(BaseModel):
    evidenceRecordId: str
    baseConfidence: float
    extractedFeatures: dict[str, Any]
    skills: list[SkillExtraction]
    processingNotes: Optional[str] = None


# ─── Endpoints ────────────────────────────────────────────────────────────────

@router.post("/extract", response_model=ExtractionResult)
async def extract_evidence(request: ExtractEvidenceRequest):
    """
    Layer 1: Extract features from evidence.
    Routes to the appropriate pipeline based on sourceType.
    Phase 2: Writes L2 features directly to Neo4j graph.
    """
    logger.info(f"Extracting {request.sourceType} for evidence {request.evidenceRecordId}")

    try:
        # Extract features (OCR, NER, Embeddings)
        result = await extraction_service.extract(request)
        
        # Write to L2 Knowledge Graph
        await graph_writer.write_evidence(request.userId, result)
        
        return result
    except Exception as e:
        logger.error(f"Extraction failed for {request.evidenceRecordId}: {e}")
        raise HTTPException(status_code=500, detail=f"Extraction failed: {str(e)}")
