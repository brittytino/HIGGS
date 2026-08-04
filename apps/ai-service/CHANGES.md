# HIGGS AI Service — Changes & Implementation Notes

> **Version:** 0.2.0  
> **Date:** 2026-08-03  
> **Scope:** `apps/ai-service` (FastAPI) + `apps/api` (NestJS — narration wiring only)

---

## Overview

This document details every change made to the HIGGS AI Service as part of implementing the four core capabilities of the Capability Inference Model (CIM):

1. **OCR & Document Extraction** — Real Tesseract OCR with PDF support and structured certificate field parsing
2. **Code Embeddings** — GitHub repository analysis through a code-aware embedding pipeline with ontology skill matching
3. **PyTorch GNN Pipeline** — Real Neo4j subgraph extraction feeding actual graph data into the GNN for competency scoring, with scores written back to Neo4j
4. **Claude API Narration (Layer 3)** — Claude API integration for grounded natural language explanation of pre-computed genome JSON

---

## File-by-File Changes

---

### `config.py`

**What changed:**
- Added `ANTHROPIC_API_KEY: str = ""` field for the Claude API (Layer 3 narration)
- Changed `STUB_ML` default from `True` to `False` — real models are now wired so stub mode is no longer the default

**Why:**
The narration service needs the Anthropic SDK key at startup. `STUB_ML` being `True` was a Phase 1 sentinel that no longer reflects the real state of the service.

---

### `requirements.txt`

**What changed:**
Added two new dependencies:
- `cloudinary` — used by `extraction_service.py` to build Cloudinary download URLs from a `public_id` when a direct URL is not passed in the metadata
- `anthropic` — the official Anthropic Python SDK used by `narration_service.py` to call the Claude API

**Why:**
Without `cloudinary`, the extraction service cannot resolve file URLs from `public_id` alone. Without `anthropic`, the narration layer cannot make Claude API calls.

---

### `.env.example`

**What changed:**
Added `ANTHROPIC_API_KEY=sk-ant-your_key_here` to the example environment file.

**Why:**
Ensures developers know they need to add this key to their `.env` for Layer 3 narration to work. The service degrades gracefully without it but narration endpoints return a static "unavailable" message.

---

### `services/graph_writer.py` *(full rewrite)*

**Before:**
- A simple class with a single `write_evidence()` method
- Created a new Neo4j driver on every call (performance problem — one connection per HTTP request)
- Wrote `Person → EvidenceNode → SkillNode` but nothing beyond that
- Never wrote `CompetencyNode` data
- GNN scores computed in memory were lost on restart

**After:**

#### Singleton Driver (`get_driver()` / `close_driver()`)
```python
_driver: Optional[AsyncDriver] = None

async def get_driver() -> AsyncDriver:
    global _driver
    if _driver is None:
        _driver = AsyncGraphDatabase.driver(...)
    return _driver
```
A module-level singleton driver is created on first use and reused for all subsequent calls. `close_driver()` is called during FastAPI lifespan shutdown. This eliminates the per-request driver overhead.

#### Schema Bootstrap (`create_indexes()`)
Called on startup via `main.py`'s lifespan. Creates five Neo4j uniqueness constraints using `IF NOT EXISTS` (safe to call on every boot):
- `Person.userId`
- `EvidenceNode.id`
- `SkillNode.ontologyRef`
- `CompetencyNode.competencyName`
- `RoleBenchmark.roleId`

#### `COMPETENCY_SKILL_CATEGORY_MAP`
A new module-level dict that maps each of the 8 HIGGS competency names to the skill categories that feed into them. Used by both `_wire_skills_to_competencies()` and `gnn_service.py`'s `_run_gnn()` to build real Skill→Competency edges.

#### `write_evidence()` — extended
Now does three things in a single session:
1. Creates `Person` and `EvidenceNode`, links them with `HAS_EVIDENCE`
2. Creates `SkillNode` nodes and `DEMONSTRATES` edges with confidence weights
3. Calls `_wire_skills_to_competencies()` to ensure all 8 `CompetencyNode` stubs exist and creates `CONTRIBUTES_TO` edges from each skill to its parent competencies

#### `write_genome()` — new method
```python
async def write_genome(self, user_id: str, competency_scores: list[dict]) -> bool
```
Persists GNN-computed competency scores to `CompetencyNode` nodes in Neo4j. Each score sets `gnnScore`, `confidenceInterval`, `version`, and `updatedAt`, and creates a `Person -[:HAS_COMPETENCY]-> CompetencyNode` edge. This means genome scores survive service restarts.

**Full graph schema after this change:**
```
Person -[:HAS_EVIDENCE]->  EvidenceNode  -[:DEMONSTRATES]->    SkillNode
SkillNode      -[:CONTRIBUTES_TO]->  CompetencyNode
Person         -[:HAS_COMPETENCY]->  CompetencyNode
```

---

### `services/ocr.py` *(full rewrite)*

**Before:**
- Downloaded an image URL and ran basic Tesseract OCR
- Returned raw text string only
- No PDF support
- No certificate field parsing

**After:**

#### `OCRService` — extended
```python
async def extract_text_from_url(self, file_url: str) -> str
```
Now detects the content type from the HTTP `Content-Type` header and file extension:
- **Images:** runs `pytesseract.image_to_string(img, config="--psm 6")` — PSM 6 ("assume a single uniform block of text") is optimal for certificate layouts
- **PDFs:** calls `_ocr_pdf()` which uses `pdf2image.convert_from_bytes()` to render each page at 200 DPI and OCR them individually, then joins all pages with `\n\n`

#### `CertParser` — new class
A stateless class with a single public method:

```python
def parse_fields(self, ocr_text: str) -> dict
```

Returns a structured dict:
```python
{
    "issuer": str | None,           # e.g. "Amazon Web Services"
    "credential_name": str | None,  # e.g. "AWS Certified Solutions Architect"
    "issue_date": str | None,       # e.g. "January 15, 2025"
    "expiry_date": str | None,      # e.g. "January 15, 2028"
    "credential_id": str | None,    # e.g. "ABC-12345-XYZ"
    "verified_issuer": bool,        # True if issuer is in KNOWN_ISSUERS set
    "confidence_multiplier": float, # 1.0 for verified issuer, 0.7 for unknown
}
```

**Extraction logic:**
- **Issuer:** Scans the text for known issuer names (from `KNOWN_ISSUERS` set of 20+ providers). Falls back to "issued by / awarded by / certified by" pattern with regex.
- **Credential name:** Searches for "certifies that / has successfully completed" patterns first; falls back to the longest ALL-CAPS or Title Case line in the first 10 lines.
- **Dates:** Multi-format regex covering `January 15, 2025`, `2025-01-15`, `01/15/2025`. First match = issue date, second = expiry.
- **Credential ID:** Regex for "Credential ID:", "Certificate Number:", "Verification Code:" followed by alphanumeric strings 6+ chars.
- **Confidence multiplier:** `1.0` for verified issuers (AWS, Google, Microsoft, Cisco, CompTIA etc.), `0.7` for unknown. Bumped `+0.1` if a credential ID is present (verifiability signal).

---

### `services/embedding.py` *(full rewrite)*

**Before:**
- Loaded `all-MiniLM-L6-v2` and provided `generate_embedding()` and `compute_similarity()`
- No concept of the HIGGS skill ontology
- GitHub extraction only used repo description as plain text

**After:**

#### `SKILL_ONTOLOGY_DESCRIPTORS`
A module-level list of 16 tuples, each defining a HIGGS ontology skill with a rich description string optimised for semantic similarity:

```python
("skill:technical:python", "Python Programming", "Technical_Depth",
 "python programming language machine learning data science scripting automation")
```

Covers: Python, JavaScript/TS, System Design, Cloud, ML, Data Engineering, DevOps, Security (Technical_Depth), Iterative Dev, Code Review, Consistency (Execution_Capability), Debugging, Algorithms (Problem_Solving), Rapid Tech Adoption (Learning_Adaptability), Technical Docs (Communication), Open Source (Leadership_Collaboration).

#### `EmbeddingService._pre_embed_ontology()`
Called once at startup. Pre-encodes all 16 ontology descriptor strings into a matrix `self._ontology_embeddings` (shape `[16, 384]`). This means skill matching is a single matrix multiplication — no per-request model calls for the ontology side.

#### `embed_code_context(context: dict) -> list[float]`
Takes a structured dict from the GitHub extraction pipeline:
```python
{
    "language": "Python",
    "languages": {"Python": 70, "JS": 20, "Shell": 10},
    "description": "...",
    "topics": ["pytorch", "ml"],
    "readme": "First 500 chars...",
    "commit_messages": ["feat: ...", "fix: ..."],
}
```
Combines all fields into a single rich text string and generates one embedding vector for the whole repo context. This is fundamentally different from just embedding the `description` string — it incorporates the full signal picture of what a repo demonstrates.

#### `match_skills_from_embedding(embedding, top_k=5, threshold=0.35) -> list[dict]`
Computes cosine similarity between the provided embedding and the pre-embedded ontology matrix:
- Normalises both vectors
- Matrix multiply: `onto_norms @ vec_norm` → similarity scores for all 16 ontology skills
- Returns top-K skills above the threshold as skill dicts with `demonstratedConfidence = similarity_score`

This is the mechanism that converts "a Python ML repo" → `{"skillName": "Machine Learning", "ontologyRef": "skill:technical:ml", "category": "Technical_Depth", "demonstratedConfidence": 0.871}`.

---

### `services/extraction_service.py` *(full rewrite)*

**Before:**
- Hardcoded `ONTOLOGY_MAPPINGS` returning the same skills for every file of the same type
- GitHub: only embedded `repo.description` as plain text
- Certification: ran raw NER on OCR text blob
- Resume: read `text_content` from metadata (never fetched from Cloudinary)
- No PDF handling, no structured cert field parsing

**After:**

#### `_extract_resume()`
1. Looks for `secure_url` or `url` in metadata first
2. If not found, calls `_build_cloudinary_url(public_id)` to construct the URL from config
3. Downloads the file and runs `OCRService.extract_text_from_url()` (handles image and PDF)
4. Runs `NERService.extract_skills()` on the OCR text
5. Falls back to filename text if OCR yields nothing

#### `_extract_certification()`
1. Downloads from Cloudinary URL (same URL resolution as resume)
2. Runs full OCR (including PDF pages)
3. Calls `CertParser.parse_fields()` to get structured fields
4. Calls `_cert_fields_to_skills()` which:
   - Maps known issuers to specific skill nodes (AWS → `skill:technical:cloud:aws`, Cisco → `skill:technical:networking`, etc.)
   - Always adds "Self-Directed Learning" for any cert
   - Also runs NER on raw OCR text for additional skills
5. Adjusts `baseConfidence` by `confidence_multiplier` from `CertParser` (so an unverified cert gets `0.85 × 0.7 = 0.595` vs `0.85 × 1.0 = 0.85` for a verified AWS cert)

#### `_extract_github()`
1. Iterates over up to 15 repos from the `metadata.repos` array (sent by NestJS `GitHubService.triggerSync()`)
2. For each repo, builds a `context` dict with: `language`, `languages` dict, `description`, `topics`, `readme`, `recentCommitMessages`
3. Calls `EmbeddingService.embed_code_context(context)` → repo embedding vector
4. Calls `EmbeddingService.match_skills_from_embedding()` → top-5 ontology skills
5. **Multi-repo boosting:** if the same `ontologyRef` skill appears across multiple repos, its `demonstratedConfidence` gets a `+0.05` boost (capped at `0.95`) — this is the cross-evidence corroboration principle
6. Calls `_cadence_to_skills()` which maps `cadenceMetrics` (passed from NestJS `fetchCommitCadence()`) to Execution skills:
   - `avgCommitsPerWeek` → "Iterative Development" score
   - `refactorRatio` → "Code Review & Refactoring" score
   - `commitMessageQuality` → "Consistent Execution" score

#### `_extract_project_doc()`
1. Downloads from Cloudinary and runs OCR (same pipeline, supports PDFs)
2. Calls `_detect_doc_sections()` which scans for presence of: `problem_statement`, `approach`, `outcome`, `metrics` sections — actual keyword detection, not hardcoded
3. Runs NER on full text

#### `_extract_experience()`
1. Combines `role + company + description` into a single text
2. Runs NER
3. Applies a **tenure bonus**: `duration_months × 0.005` added to each skill's confidence (capped at `+0.10`) — longer roles = slightly higher confidence for self-reported data

---

### `services/gnn_service.py` *(full rewrite)*

**Before:**
- Connected to Neo4j only to count evidence nodes and skills (`COUNT(e)`, `COUNT(DISTINCT s)`)
- Used those counts to construct `torch.rand((num_nodes, 16))` and `torch.randint(0, num_nodes, ...)` — **completely random data**
- GNN ran a forward pass on fictional graph data; scores had zero relationship to actual evidence
- `isStub` hardcoded to `False` (lying to callers)
- No `write_genome()` call — scores computed in memory only

**After:**

#### `_fetch_subgraph(user_id) -> dict`
Executes two real Cypher queries:

**Query 1 — Evidence nodes:**
```cypher
MATCH (p:Person {userId: $userId})-[:HAS_EVIDENCE]->(e:EvidenceNode)
RETURN e.id, e.sourceType, e.baseConfidence
```

**Query 2 — Skill nodes + Evidence→Skill edges:**
```cypher
MATCH (p:Person {userId: $userId})-[:HAS_EVIDENCE]->(e:EvidenceNode)
      -[r:DEMONSTRATES]->(s:SkillNode)
RETURN e.id, s.ontologyRef, s.category, r.confidence
```

Returns a `subgraph` dict:
```python
{
    "evidence_nodes": [{"id", "sourceType", "baseConfidence"}, ...],
    "skill_nodes": [{"ontologyRef", "category", "confidence"}, ...],
    "competency_nodes": [{"competencyName"}, ...],  # all 8 HIGGS competencies
    "evidence_skill_edges": [(evidence_idx, skill_idx), ...],
}
```

#### `_run_gnn(subgraph) -> list[dict]`
Builds real PyTorch tensors from the actual graph data:

**Node feature matrix `[n_total, 16]`:**
- **Evidence nodes:** one-hot encoding of `sourceType` in positions 0-4 (GITHUB=0, CERT=1, CLOUDINARY=2, PROJECT_DOC=3, EXPERIENCE=4); `baseConfidence` in position 5
- **Skill nodes:** one-hot encoding of `category` in positions 0-7 (8 categories); `skill confidence` in position 8
- **Competency nodes:** normalised competency index in position 0

Node layout is contiguous: `[evidence_nodes | skill_nodes | competency_nodes]`

**Edge index `[2, num_edges]`:**
- **Evidence→Skill edges:** built directly from the `evidence_skill_edges` list returned by `_fetch_subgraph()` — these are real `DEMONSTRATES` relationships from Neo4j, bidirectional
- **Skill→Competency edges:** derived from `COMPETENCY_SKILL_CATEGORY_MAP` — each skill node is connected to the competencies its category feeds into

**Forward pass:**
```python
with torch.no_grad():
    preds = self.model(features, edge_index)  # [n_total, 1]
```

**Confidence calculation:**
Graph density (`num_edges / num_nodes`) drives confidence — a denser graph (more corroborated evidence) gets higher confidence. Formula: `min(0.25 + density * 0.15 + n_evidence * 0.05, 0.95)`

#### `_heuristic_score(subgraph)` — new fallback
When PyTorch is not installed, uses a deterministic weighted scoring based on evidence type counts. Produces scores in the 0-85 range (vs GNN's 0-95 range), which signals to callers that heuristic scoring is active.

#### `recompute()` — extended
Now calls `await self._graph_writer.write_genome(user_id, scores)` after every inference run. This ensures scores are always persisted to Neo4j, not just held in the in-memory `_genome_cache`.

`isStub` is now set truthfully: `self.model is None`.

---

### `services/narration_service.py` *(new file)*

Implements Layer 3 of the CIM — natural language explanation of pre-computed scores.

#### Design constraint
The service enforces the core HIGGS architectural rule:

> **The LLM cannot generate, modify, or invent scores. It can only describe what the graph already computed.**

This is enforced via the system prompt:

```
STRICT RULES:
1. You describe ONLY what the JSON data shows. Never invent, infer, or estimate scores.
2. You NEVER generate, modify, or suggest a score.
3. If the data is sparse, say so clearly rather than filling in gaps.
4. Keep language professional, clear, and grounded — no hype, no superlatives.
5. Always cite specific competency names and their scores from the JSON.
6. Do not add recommendations or advice unless specifically asked.
```

#### `NarrationService.__init__()`
- Checks `_ANTHROPIC_AVAILABLE` (import guard for `anthropic` SDK)
- Checks `settings.ANTHROPIC_API_KEY` is non-empty
- Creates `anthropic.Anthropic(api_key=...)` client if both conditions met
- Sets `self._client = None` if unavailable — narration gracefully returns a static message rather than raising

#### `narrate_genome(genome: dict) -> str`
Strips the genome to scoring-relevant fields only (`userId`, `version`, `overallConfidence`, `competencies`) and passes it as locked JSON in the prompt. Instructs Claude to:
- Describe the top 3 strongest competencies
- Note any low-confidence competencies (below 0.4)
- Keep to 3–4 paragraphs, no bullet points
- `max_tokens=700`

#### `narrate_competency(competency_data: dict) -> str`
Targeted explanation for a single competency node — intended for the "click to expand" behaviour on the Genome Dashboard. `max_tokens=250`.

**Model:** `claude-3-5-sonnet-20241022`

---

### `routers/narration.py` *(new file)*

Two new FastAPI endpoints:

#### `POST /api/v1/narration/describe`
```python
class NarrateGenomeRequest(BaseModel):
    userId: str
    genome: Optional[dict] = None  # if omitted, fetched from GNN service
```
- If `genome` is `None`, calls `gnn_service.get_genome(userId)` to retrieve the latest computed genome
- Passes it to `narration_service.narrate_genome()`
- Returns `{ userId, narration, available }`

If `available=False` (no API key), returns a static message instead of erroring — callers can check `available` to decide whether to show the narration section in the UI.

#### `POST /api/v1/narration/competency`
```python
class NarrateCompetencyRequest(BaseModel):
    competencyName: str
    gnnScore: float
    confidenceInterval: float
    skillCount: Optional[int]
    evidenceCount: Optional[int]
    topSkills: Optional[list[str]]
```
Returns a 2–3 sentence Claude explanation of a single competency node with its score.

---

### `main.py`

**What changed:**
1. Added `from routers import ..., narration` import
2. Added `from services.graph_writer import create_indexes, close_driver` import
3. Replaced the empty lifespan placeholder with real startup/shutdown logic:
   - **Startup:** calls `await create_indexes()` to ensure Neo4j constraints exist; catches and logs exceptions without blocking startup (Neo4j may not be immediately reachable)
   - **Shutdown:** calls `await close_driver()` to cleanly release the singleton driver connection
4. Registered the narration router: `app.include_router(narration.router, prefix="/api/v1/narration", tags=["Narration"])`
5. Bumped version from `0.1.0` to `0.2.0`
6. Updated root endpoint to reflect real layer status

**FastAPI routes after this change:**

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/health` | Service health + layer status |
| POST | `/api/v1/extraction/extract` | L1: Extract evidence features |
| POST | `/api/v1/gnn/recompute` | L2: Trigger GNN recompute |
| GET | `/api/v1/gnn/genome/{user_id}` | L2: Fetch computed genome |
| POST | `/api/v1/narration/describe` | L3: Narrate full genome |
| POST | `/api/v1/narration/competency` | L3: Narrate single competency |

---

### `verify.py` *(new file)*

A standalone verification script that tests all components without requiring the server to be running. Run with:

```bash
cd apps/ai-service
python verify.py
```

Tests:
- All imports resolve correctly
- `CertParser` correctly extracts fields from a sample AWS certificate OCR text
- `EmbeddingService` generates vectors and matches them to ontology skills
- `GnnService` heuristic and GNN scoring returns 8 competency scores
- `NarrationService` initialises (reports whether API key is configured)
- All four routers register correctly
- All expected FastAPI routes exist on the `app` object

---

## NestJS Changes (`apps/api/`)

Only three files changed on the NestJS side — the HTTP connection to FastAPI was already wired.

### `src/ai-client/ai-client.service.ts`

Added two new methods:

#### `narrateGenome(userId, genome?) -> Promise<{ narration, available }>`
Calls `POST /api/v1/narration/describe` on the FastAPI service. If the call fails for any reason (FastAPI down, API key missing), returns `{ narration: "Narration service temporarily unavailable.", available: false }` — never throws.

#### `narrateCompetency(competencyData) -> Promise<{ narration, available }>`
Calls `POST /api/v1/narration/competency` with a typed competency data object.

Both methods follow the same error-handling pattern as the existing `triggerGnnRecompute()` — non-blocking, logs warnings, returns a safe fallback.

### `src/genome/genome.service.ts`

Added `getNarration(userId)`:
1. Calls `this.getGenome(userId)` to fetch the latest merged genome
2. Calls `this.aiClient.narrateGenome(userId, genome)`
3. Returns `{ userId, narration, narrationAvailable, genome }` — includes the genome so the frontend can display scores and narration together

### `src/genome/genome.controller.ts`

Added `GET /api/v1/genome/narration` endpoint:
- JWT-protected (same as all other genome endpoints)
- Returns `{ userId, narration, narrationAvailable, genome }`
- Full Swagger `@ApiOperation` and `@ApiResponse` decorators

---

## How the 4 Pipelines Connect End-to-End

```
User uploads cert/resume → Cloudinary → NestJS webhook
  → BullMQ job → EvidenceProcessor
    → aiClient.extractEvidence() → FastAPI POST /extraction/extract
      → ExtractionService routes by sourceType:
          CERTIFICATION: download → OCR → CertParser → issuer-mapped skills
          CLOUDINARY_FILE: download → OCR → NER
          GITHUB: repos + cadence → embed_code_context() → match_skills_from_embedding()
          PROJECT_DOC: download → OCR → section detection → NER
          EXPERIENCE: role text → NER → tenure bonus
      → GraphWriterService.write_evidence()
          → Person → EvidenceNode → SkillNode (DEMONSTRATES)
          → SkillNode → CompetencyNode (CONTRIBUTES_TO)
      ← ExtractionResult returned to NestJS

  → aiClient.triggerGnnRecompute() → FastAPI POST /gnn/recompute
    → GnnService._fetch_subgraph() → real Neo4j graph query
    → GnnService._run_gnn() → real node features + real edge index → PyTorch forward pass
    → GraphWriterService.write_genome() → CompetencyNode scores persisted

  → frontend calls GET /genome → GenomeService.getGenome()
    → merges AI genome scores with Neo4j provenance
  → frontend calls GET /genome/narration → GenomeService.getNarration()
    → aiClient.narrateGenome() → FastAPI POST /narration/describe
      → NarrationService.narrate_genome() → Claude API
        (locked JSON payload — no scoring authority)
      ← natural language explanation returned
```

---

## What Still Needs Work

| Item | Why not done here |
|---|---|
| **GNN model training** | Requires an aggregate evidence-outcome dataset. The model currently uses random initial weights — inference runs correctly but scores are not yet meaningful. Needs a training pipeline. |
| **Industry Benchmark Engine** | `RoleBenchmark` nodes are schema-ready (constraint created at startup) but no benchmark data seeded yet |
| **Cross-Evidence Consistency Engine** | `computeCorroborations()` is called in NestJS `EvidenceProcessor` (already wired) but the `CORROBORATES` edge logic in Neo4j needs the graph library implementation |
| **Certificate verification API calls** | AWS/GCP/MS credential verification API hooks — confidence multiplier currently based only on issuer name matching |
| **README fetching in GitHub sync** | NestJS `GitHubService.triggerSync()` currently passes repo list without README content — needs one extra GitHub API call per repo to populate `readme` field |
