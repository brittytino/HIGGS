from fastapi import APIRouter

router = APIRouter()


@router.get("/health")
async def health():
    return {
        "status": "healthy",
        "service": "Helix AI Service",
        "layers": {
            "L1_extraction": "operational",
            "L2_gnn": "stub",       # Phase 2: real GNN
            "L3_narration": "stub", # Phase 2: real LLM narration
        },
    }
