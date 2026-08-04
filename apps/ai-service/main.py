"""
Project HIGGS — AI Service (FastAPI)
Capability Inference Model: Evidence Extraction, GNN Scoring, Claude Narration
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from routers import extraction, gnn, health, narration
from config import settings
from services.graph_writer import create_indexes, close_driver

# ─── Logging ──────────────────────────────────────────────────────────────────

logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger("higgs.ai-service")


# ─── Lifespan ────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🧬 HIGGS AI Service starting up...")
    try:
        await create_indexes()
        logger.info("✅ Neo4j schema constraints ready")
    except Exception as e:
        logger.warning(f"Neo4j not reachable at startup (will retry on first request): {e}")
    yield
    await close_driver()
    logger.info("🧬 HIGGS AI Service shut down cleanly")


# ─── App ─────────────────────────────────────────────────────────────────────

app = FastAPI(
    title="HIGGS AI Service",
    description=(
        "Capability Inference Model — "
        "L1 Evidence Extraction | L2 GNN Scoring | L3 Claude Narration"
    ),
    version="0.2.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

# ─── CORS ─────────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.CORS_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ──────────────────────────────────────────────────────────────────

app.include_router(health.router,     prefix="/api/v1",            tags=["Health"])
app.include_router(extraction.router, prefix="/api/v1/extraction",  tags=["Extraction"])
app.include_router(gnn.router,        prefix="/api/v1/gnn",         tags=["GNN"])
app.include_router(narration.router,  prefix="/api/v1/narration",   tags=["Narration"])


# ─── Root ─────────────────────────────────────────────────────────────────────

@app.get("/")
async def root():
    return {
        "service": "HIGGS AI Service",
        "version": "0.2.0",
        "status": "operational",
        "layer": "CIM — Capability Inference Model",
        "docs": "/api/docs",
        "layers": {
            "L1_extraction": "operational (OCR + PDF + code embeddings)",
            "L2_gnn":        "operational (real Neo4j subgraph + PyTorch GNN)",
            "L3_narration":  "operational (Claude API — requires ANTHROPIC_API_KEY)",
        },
    }
