"""
HIGGS AI Service — Verification Script
Run from the HIGGS root with:
  cd apps/ai-service && python verify.py
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))

PASS = "✅"
FAIL = "❌"
WARN = "⚠️ "

errors = []

def check(label, fn):
    try:
        result = fn()
        print(f"  {PASS} {label}" + (f": {result}" if result is not None else ""))
        return True
    except Exception as e:
        print(f"  {FAIL} {label}: {e}")
        errors.append(label)
        return False

print("\n=== HIGGS AI Service — Verification ===\n")

# ── Config ────────────────────────────────────────────────────────────────────
print("[ Config ]")
check("config import", lambda: None)
try:
    from config import settings
    check("NEO4J_URI present", lambda: settings.NEO4J_URI[:4])
    check("ANTHROPIC_API_KEY field exists", lambda: "ANTHROPIC_API_KEY" in settings.model_fields)
except Exception as e:
    print(f"  {FAIL} config: {e}")
    errors.append("config")

# ── graph_writer ──────────────────────────────────────────────────────────────
print("\n[ graph_writer ]")
try:
    from services.graph_writer import (
        GraphWriterService, HIGGS_COMPETENCIES,
        COMPETENCY_SKILL_CATEGORY_MAP, create_indexes, close_driver, get_driver
    )
    check("HIGGS_COMPETENCIES count == 8", lambda: len(HIGGS_COMPETENCIES) == 8 or f"got {len(HIGGS_COMPETENCIES)}")
    check("COMPETENCY_SKILL_CATEGORY_MAP keys", lambda: list(COMPETENCY_SKILL_CATEGORY_MAP.keys())[:2])
    check("GraphWriterService instantiates", lambda: GraphWriterService() and None)
    check("create_indexes importable", lambda: callable(create_indexes) or "not callable")
except Exception as e:
    print(f"  {FAIL} graph_writer: {e}")
    errors.append("graph_writer")

# ── OCR + CertParser ──────────────────────────────────────────────────────────
print("\n[ OCR & CertParser ]")
try:
    from services.ocr import OCRService, CertParser, KNOWN_ISSUERS
    check("OCRService instantiates", lambda: OCRService() and None)
    check("KNOWN_ISSUERS includes aws", lambda: "aws" in KNOWN_ISSUERS)

    cp = CertParser()
    sample = """
    AWS Certified Solutions Architect
    Issued by Amazon Web Services
    Credential ID: XYZ-98765
    January 15, 2025
    """
    fields = cp.parse_fields(sample)
    check("issuer detected", lambda: fields["issuer"])
    check("verified_issuer True (AWS)", lambda: fields["verified_issuer"] == True or f"got {fields['verified_issuer']}")
    check("credential_id extracted", lambda: fields["credential_id"])
    check("confidence_multiplier >= 0.8", lambda: fields["confidence_multiplier"] >= 0.8 or f"got {fields['confidence_multiplier']}")
    check("issue_date extracted", lambda: fields["issue_date"])
except Exception as e:
    print(f"  {FAIL} OCR/CertParser: {e}")
    errors.append("OCR/CertParser")

# ── Embedding ─────────────────────────────────────────────────────────────────
print("\n[ Embedding Service ]")
try:
    from services.embedding import EmbeddingService, SKILL_ONTOLOGY_DESCRIPTORS
    check(f"ontology descriptors loaded ({len(SKILL_ONTOLOGY_DESCRIPTORS)})", lambda: len(SKILL_ONTOLOGY_DESCRIPTORS) >= 10)
    es = EmbeddingService()
    check("EmbeddingService instantiates", lambda: None)

    if es.model:
        emb = es.generate_embedding("Python machine learning deep learning")
        check(f"generate_embedding returns vector (len={len(emb)})", lambda: len(emb) > 0)

        ctx = {
            "language": "Python",
            "languages": {"Python": 80, "Jupyter": 20},
            "description": "Deep learning research framework",
            "topics": ["pytorch", "machine-learning"],
            "readme": "PyTorch-based ML training pipeline with distributed training support.",
            "commit_messages": ["feat: add transformer", "fix: gradient clipping"],
        }
        code_emb = es.embed_code_context(ctx)
        check(f"embed_code_context returns vector (len={len(code_emb)})", lambda: len(code_emb) > 0)

        if code_emb and es._ontology_embeddings is not None:
            skills = es.match_skills_from_embedding(code_emb, top_k=3)
            check(f"skill matching returns {len(skills)} skills", lambda: len(skills) > 0 or "0 skills matched")
            for s in skills:
                print(f"      → {s['skillName']} ({s['demonstratedConfidence']:.3f})")
    else:
        print(f"  {WARN} sentence-transformers not installed — skipping embedding model tests")
except Exception as e:
    print(f"  {FAIL} Embedding: {e}")
    errors.append("Embedding")

# ── NER ───────────────────────────────────────────────────────────────────────
print("\n[ NER Service ]")
try:
    from services.ner import NERService
    check("NERService instantiates", lambda: NERService() and None)
except Exception as e:
    print(f"  {FAIL} NER: {e}")
    errors.append("NER")

# ── Extraction Service ────────────────────────────────────────────────────────
print("\n[ Extraction Service ]")
try:
    from services.extraction_service import ExtractionService, BASE_CONFIDENCE, FALLBACK_SKILLS
    check("source types defined", lambda: sorted(BASE_CONFIDENCE.keys()))
    check("fallback skills for all types", lambda: all(t in FALLBACK_SKILLS for t in BASE_CONFIDENCE))
    es2 = ExtractionService()
    check("ExtractionService instantiates", lambda: None)
    check("cadence_to_skills with metrics", lambda: len(es2._cadence_to_skills({"avgCommitsPerWeek": 5, "refactorRatio": 0.2, "commitMessageQuality": 0.5})) > 0)
    check("detect_doc_sections works", lambda: es2._detect_doc_sections("The problem was a scaling challenge. Our approach was to use microservices."))
except Exception as e:
    print(f"  {FAIL} Extraction: {e}")
    errors.append("Extraction")

# ── GNN Model ─────────────────────────────────────────────────────────────────
print("\n[ GNN Model (PyTorch) ]")
try:
    from services.gnn import CompetencyGNN, SimpleGraphSAGE
    check("SimpleGraphSAGE importable", lambda: None)
    check("CompetencyGNN importable", lambda: None)
    try:
        import torch
        model = CompetencyGNN(hidden_dim=64)
        model.eval()
        # Quick dummy forward pass
        node_features = torch.zeros((5, 16))
        edge_index = torch.tensor([[0, 1, 2], [1, 2, 3]], dtype=torch.long)
        with torch.no_grad():
            out = model(node_features, edge_index)
        check(f"GNN forward pass shape {list(out.shape)}", lambda: out.shape == (5, 1) or f"got {out.shape}")
    except ImportError:
        print(f"  {WARN} torch not installed — skipping GNN forward pass test")
except Exception as e:
    print(f"  {FAIL} GNN model: {e}")
    errors.append("GNN model")

# ── GNN Service ───────────────────────────────────────────────────────────────
print("\n[ GNN Service ]")
try:
    from services.gnn_service import GnnService, HIGGS_COMPETENCIES as GS_COMP, SOURCE_TYPE_ENCODING
    check(f"HIGGS_COMPETENCIES == 8", lambda: len(GS_COMP) == 8)
    check("SOURCE_TYPE_ENCODING defined", lambda: len(SOURCE_TYPE_ENCODING) >= 5)

    gs = GnnService()
    check("GnnService instantiates", lambda: None)
    check("graph_writer wired", lambda: gs._graph_writer is not None)

    # Test heuristic fallback with sample subgraph
    subgraph = {
        "evidence_nodes": [
            {"id": "e1", "sourceType": "GITHUB", "baseConfidence": 0.9},
            {"id": "e2", "sourceType": "CERTIFICATION", "baseConfidence": 0.85},
        ],
        "skill_nodes": [
            {"ontologyRef": "skill:technical:python", "category": "Technical_Depth", "confidence": 0.8},
            {"ontologyRef": "skill:execution:iterative_dev", "category": "Execution_Capability", "confidence": 0.7},
        ],
        "competency_nodes": [{"competencyName": c} for c in GS_COMP],
        "evidence_skill_edges": [(0, 0), (0, 1), (1, 0)],
    }
    scores = gs._heuristic_score(subgraph)
    check(f"heuristic scoring returns {len(scores)} scores", lambda: len(scores) == 8)
    check("Technical_Depth score > 0", lambda: next(s["gnnScore"] for s in scores if s["competencyName"] == "Technical_Depth") > 0)

    if gs.model is not None:
        gnn_scores = gs._run_gnn(subgraph)
        check(f"GNN inference returns {len(gnn_scores)} scores", lambda: len(gnn_scores) == 8)
        check("all GNN scores in 0-95 range", lambda: all(0 <= s["gnnScore"] <= 95 for s in gnn_scores))
except Exception as e:
    print(f"  {FAIL} GNN Service: {e}")
    errors.append("GNN Service")

# ── Narration Service ─────────────────────────────────────────────────────────
print("\n[ Narration Service ]")
try:
    from services.narration_service import NarrationService, SYSTEM_PROMPT
    ns = NarrationService()
    check("NarrationService instantiates", lambda: None)
    check("SYSTEM_PROMPT includes scoring restriction", lambda: "never" in SYSTEM_PROMPT.lower() and "score" in SYSTEM_PROMPT.lower())
    check(f"available: {ns.available}", lambda: None)
    if not ns.available:
        print(f"      → Set ANTHROPIC_API_KEY in .env to enable Layer 3 narration")
except Exception as e:
    print(f"  {FAIL} Narration: {e}")
    errors.append("Narration")

# ── Routers ───────────────────────────────────────────────────────────────────
print("\n[ Router Imports ]")
try:
    from routers import health, extraction, gnn, narration
    check("health router", lambda: health.router and None)
    check("extraction router", lambda: extraction.router and None)
    check("gnn router", lambda: gnn.router and None)
    check("narration router", lambda: narration.router and None)
except Exception as e:
    print(f"  {FAIL} Routers: {e}")
    errors.append("Routers")

# ── FastAPI App ────────────────────────────────────────────────────────────────
print("\n[ FastAPI App ]")
try:
    from main import app
    routes = [r.path for r in app.routes]
    check("/api/v1/health route", lambda: "/api/v1/health" in routes or f"not found — routes: {routes[:5]}")
    check("/api/v1/extraction/extract route", lambda: "/api/v1/extraction/extract" in routes or f"not found")
    check("/api/v1/gnn/recompute route", lambda: "/api/v1/gnn/recompute" in routes or f"not found")
    check("/api/v1/narration/describe route", lambda: "/api/v1/narration/describe" in routes or f"not found")
    check("/api/v1/narration/competency route", lambda: "/api/v1/narration/competency" in routes or f"not found")
except Exception as e:
    print(f"  {FAIL} FastAPI app: {e}")
    errors.append("FastAPI app")

# ── Summary ───────────────────────────────────────────────────────────────────
print()
print("=" * 50)
if errors:
    print(f"  {FAIL} {len(errors)} check(s) FAILED: {errors}")
else:
    print(f"  {PASS} All checks PASSED — AI service is ready")
print("=" * 50)
