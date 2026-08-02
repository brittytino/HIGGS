"""
Project Helix — AI Service (FastAPI)
Capability Inference Model: Evidence Extraction, GNN Scoring, Narration
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from routers import extraction, gnn, health
from config import settings

# ─── Logging ──────────────────────────────────────────────────────────────────

logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger("helix.ai-service")


# ─── Lifespan ────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🧬 Helix AI Service starting up...")
    # TODO Phase 2: Load ML models, warm up GNN, connect to Neo4j
    yield
    logger.info("🧬 Helix AI Service shutting down...")


# ─── App ─────────────────────────────────────────────────────────────────────

app = FastAPI(
    title="Helix AI Service",
    description="Capability Inference Model — Evidence Extraction, GNN Scoring, Narration Layer",
    version="0.1.0",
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

app.include_router(health.router, prefix="/api/v1", tags=["Health"])
app.include_router(extraction.router, prefix="/api/v1/extraction", tags=["Extraction"])
app.include_router(gnn.router, prefix="/api/v1/gnn", tags=["GNN"])


# ─── Root ─────────────────────────────────────────────────────────────────────

@app.get("/")
async def root():
    return {
        "service": "Helix AI Service",
        "version": "0.1.0",
        "status": "operational",
        "layer": "CIM — Capability Inference Model",
        "docs": "/api/docs",
    }
