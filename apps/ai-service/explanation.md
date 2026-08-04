# HIGGS AI Service — Architecture & Technical Explanation

> **Location:** `apps/ai-service/explanation.md`  
> **Framework:** FastAPI (`v0.2.0`)  
> **Core Architecture:** Capability Inference Model (CIM) — 3-Layer Intelligent Engine  

---

## 1. Executive Summary & Overview

The **HIGGS AI Service** is a Python-based FastAPI microservice responsible for taking heterogeneous user evidence (GitHub repositories, OCR document scans, PDF certificates, work experience records, system design documents) and transforming them into a dynamic **Capability Genome** consisting of 8 standard competency scores and confidence metrics.

The service operates as a **3-Layer Capability Inference Model (CIM)**:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      HIGGS AI SERVICE (FastAPI)                         │
└─────────────────────────────────────────────────────────────────────────┘
                                     │
   ┌─────────────────────────────────┼─────────────────────────────────┐
   │                                 │                                 │
   ▼                                 ▼                                 ▼
┌────────────────────────┐  ┌────────────────────────┐  ┌────────────────────────┐
│ LAYER 1: EXTRACTION    │  │ LAYER 2: GNN SCORING   │  │ LAYER 3: NARRATION     │
│ • OCR & PDF Processing │  │ • Neo4j Subgraph Fetch │  │ • Anthropic Claude API │
│ • Cert Field Parser    │  │ • 16-Dim Node Tensors  │  │ • Locked JSON Prompts  │
│ • Code Embeddings      │  │ • PyTorch GraphSAGE    │  │ • Guardrailed Outputs  │
│ • Zero-Shot NER        │  │ • Neo4j GraphWriter    │  │ • Per-Node Descriptions│
└────────────────────────┘  └────────────────────────┘  └────────────────────────┘
```

---

## 2. System Entry Point & Configuration

### `config.py` — Environment Settings
Manages application configuration using Pydantic `BaseSettings` (`config.py`):
- **App & Network:** `DEBUG` mode, `CORS_ORIGIN` (defaults to `http://localhost:3000`).
- **Graph Storage (Neo4j):** `NEO4J_URI`, `NEO4J_USER`, `NEO4J_PASSWORD`, `NEO4J_DATABASE`.
- **Media Uploads:** `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` for direct file retrieval.
- **LLM Provider:** `ANTHROPIC_API_KEY` for Claude 3.5 Sonnet narration.

### `main.py` — FastAPI Application Lifecycle
- **Lifespan Manager (`@asynccontextmanager`):** 
  - On startup: calls `create_indexes()` in `graph_writer.py` to ensure Neo4j uniqueness constraints exist.
  - On shutdown: cleanly closes the singleton Neo4j driver connection (`close_driver()`).
- **Router Registration:** Mounts 4 modular APIRouters under `/api/v1`:
  - `/api/v1/health` → System readiness probe
  - `/api/v1/extraction` → Layer 1 Feature Extraction
  - `/api/v1/gnn` → Layer 2 Graph Neural Network scoring
  - `/api/v1/narration` → Layer 3 Claude API narration

---

## 3. Layer 1: Evidence Extraction Pipeline (`/api/v1/extraction/*`)

Layer 1 handles incoming evidence records sent by the NestJS API gateway. It converts unstructured raw data into structured skill nodes with demonstrated confidence scores.

### Router & DTOs (`routers/extraction.py`)
- Endpoint: `POST /api/v1/extraction/extract`
- Payload: `ExtractEvidenceRequest` (`evidenceRecordId`, `sourceType`, `cloudinaryId`, `userId`, `metadata`).
- Response: `ExtractionResult` (`evidenceRecordId`, `baseConfidence`, `extractedFeatures`, `skills`, `processingNotes`).

### Extraction Dispatcher (`services/extraction_service.py`)
Routes request by `sourceType` across 5 dedicated extraction routines:

```
               ┌───────────────────────┐
               │    Evidence Source    │
               └───────────┬───────────┘
                           │
       ┌───────────┬───────┼───────┬───────────┐
       ▼           ▼       ▼       ▼           ▼
  CLOUDINARY  CERTIFICATE GITHUB PROJECT_DOC EXPERIENCE
       │           │       │       │           │
     OCR/PDF      OCR     Code   OCR/PDF     Text NER
       │       CertParser Embed   NER           │
       ▼           │       │       │            ▼
      NER          ▼       ▼       ▼       Tenure Bonus
       │        Skills  Ontology Skills         │
       └───────────┴───────┼───────┴────────────┘
                           ▼
               GraphWriter → Neo4j
```

1. **`CLOUDINARY_FILE` (Resumes / General Files):**
   - Downloads file from Cloudinary URL.
   - Converts PDF/images to text using `OCRService`.
   - Runs HuggingFace Zero-Shot NER (`NERService`) to discover technical/soft skills.

2. **`CERTIFICATION` (Certificates & Credentials):**
   - Runs OCR on certificate scan.
   - Applies regex rules in `CertParser` to extract `issuer`, `credential_name`, `issue_date`, `expiry_date`, and `credential_id`.
   - Checks issuer against `KNOWN_ISSUERS` lookup (AWS, GCP, Azure, Cisco, CompTIA, etc.). Verified issuers receive full confidence multiplier (`1.0`), while unknown issuers receive a penalty multiplier (`0.7`).

3. **`GITHUB` (Code Repositories & Cadence):**
   - Combines repository languages, README text, topics, and recent commit messages into a unified text block.
   - Computes a code context embedding using `EmbeddingService`.
   - Performs cosine similarity matching against 16 HIGGS skill ontology descriptors (`match_skills_from_embedding`).
   - Applies multi-repo boosting: if the same skill appears across multiple repositories, demonstrated confidence is boosted (`+0.05` per extra repo, capped at `0.95`).

4. **`PROJECT_DOC` (Architecture & Technical Specs):**
   - Parses section headers (`problem_statement`, `approach`, `outcome`, `metrics`).
   - Runs OCR/NER to extract technical skills and framing capabilities.

5. **`EXPERIENCE` (Work History):**
   - Parses duration in months (`duration_months`).
   - Applies tenure bonus (`months * 0.005`). Base confidence is lower (`0.45`) due to self-reported nature.

### OCR & Certificate Parsing (`services/ocr.py`)
- **`OCRService`**: Uses `pytesseract` with Page Segmentation Mode 6 (`--psm 6`, single uniform block of text). For PDFs, converts pages to images at 200 DPI via `pdf2image` (`convert_from_bytes`).
- **`CertParser`**: Employs compiled regular expressions:
  - `_DATE_RE`: Matches month names, ISO dates (`YYYY-MM-DD`), and standard date slash formats.
  - `_CRED_ID_RE`: Matches credential verification IDs (`Credential ID: AWS-12345`).

### Semantic Code Embeddings & Skill Matching (`services/embedding.py`)
- **Model:** `sentence-transformers` model `all-MiniLM-L6-v2` (produces 384-dimensional vector embeddings).
- **Ontology Descriptors (`SKILL_ONTOLOGY_DESCRIPTORS`):** 16 pre-defined skill reference vectors across 8 standard categories (e.g. `skill:technical:python`, `skill:technical:cloud`, `skill:execution:code_review`).
- **Cosine Similarity:**
  $$\text{Similarity}(\mathbf{u}, \mathbf{v}) = \frac{\mathbf{u} \cdot \mathbf{v}}{\|\mathbf{u}\| \|\mathbf{v}\|}$$
  Compares code context embedding $\mathbf{v}$ against normalized matrix of ontology embeddings. Returns top-k matching skills above a similarity threshold ($0.32$).

### Zero-Shot Named Entity Recognition (`services/ner.py`)
- Uses HuggingFace Transformers pipeline (`zero-shot-classification` with `facebook/bart-large-mnli`).
- Classifies candidate labels (`Python`, `Docker`, `System Design`, `Agile`, etc.) against text snippets. Labels with confidence score $> 0.6$ are mapped to inferred skill objects.

---

## 4. Layer 2: Graph Neural Network & Graph Persistence (`/api/v1/gnn/*`)

Layer 2 computes competency scores from the graph structure and persists them to Neo4j.

### Graph Architecture & Cypher Schema (`services/graph_writer.py`)
The Neo4j Knowledge Graph represents evidence provenance using 4 node types:

```
 (Person) ──[:HAS_EVIDENCE]──> (EvidenceNode) ──[:DEMONSTRATES]──> (SkillNode)
    │                                                                   │
    │                                                                   │
 [:HAS_COMPETENCY]                                              [:CONTRIBUTES_TO]
    │                                                                   │
    ▼                                                                   ▼
 (CompetencyNode) <──────────────────────────────────────────────────────┘
```

- **Uniqueness Constraints:** Enforced on boot via `create_indexes()` (`person_userId`, `evidence_id`, `skill_ontologyRef`, `competency_name`).
- **`write_evidence()`:** Merges Person, EvidenceNode, and SkillNodes; creates `HAS_EVIDENCE` and `DEMONSTRATES` edges.
- **`write_genome()`:** Updates `CompetencyNode` scores (`gnnScore`, `confidenceInterval`, `version`) and links `Person -[:HAS_COMPETENCY]-> CompetencyNode`.

### PyTorch GraphSAGE Architecture (`services/gnn.py`)
- **`SimpleGraphSAGE` Layer:** Custom PyTorch GraphSAGE layer built without heavy external dependencies.
  1. **Message Aggregation:** Mean aggregation over incoming neighbor nodes ($\text{src} \to \text{dst}$) using `scatter_add_`:
     $$\mathbf{m}_v = \frac{1}{|\mathcal{N}(v)|} \sum_{u \in \mathcal{N}(v)} \mathbf{h}_u$$
  2. **Node Update:** Linear projection of self-features and aggregated neighbor messages, followed by ReLU activation:
     $$\mathbf{h}_v' = \text{ReLU}\left(\mathbf{W}_l \mathbf{h}_v + \mathbf{W}_r \mathbf{m}_v\right)$$
- **`CompetencyGNN` Model:**
  - 2-layer GraphSAGE architecture with Hidden Dimension = 64.
  - Dropout layer ($p = 0.2$).
  - Final linear projection layer + Sigmoid activation yielding node score predictions in $[0.0, 1.0]$.

### GNN Service Pipeline (`services/gnn_service.py`)

1. **Subgraph Fetch (`_fetch_subgraph`):** Runs Cypher queries against Neo4j to pull all `EvidenceNode` and `SkillNode` elements associated with a target `userId`.
2. **Tensor Construction (`_run_gnn`):**
   Constructs a contiguous node feature matrix $\mathbf{X} \in \mathbb{R}^{N_\text{total} \times 16}$ for:
   $$N_\text{total} = N_\text{evidence} + N_\text{skill} + N_\text{competency}$$
   - **Evidence Nodes:** One-hot encoding of `sourceType` (columns 0–4) + `baseConfidence` (column 5).
   - **Skill Nodes:** One-hot encoding of `category` (columns 0–7) + `confidence` (column 8).
   - **Competency Nodes:** Normalized competency index (column 0).
3. **Edge Index Construction:**
   Builds bidirectional edge index tensor $\mathbf{E} \in \mathbb{Z}^{2 \times E_\text{total}}$ connecting:
   - `EvidenceNode` $\longleftrightarrow$ `SkillNode` (from Neo4j `DEMONSTRATES` relationships).
   - `SkillNode` $\longrightarrow$ `CompetencyNode` (mapped via `COMPETENCY_SKILL_CATEGORY_MAP`).
4. **Inference & Scoring:**
   Executes PyTorch model forward pass without gradient computation (`torch.no_grad()`). Extracts the sub-tensor for `CompetencyNode` output predictions, scales scores to $[0.0, 100.0]$, and estimates confidence intervals based on graph density:
   $$\text{Confidence} = \min\left(0.25 + 0.15 \cdot \text{Density} + 0.05 \cdot N_\text{evidence}, 0.95\right)$$
5. **Deterministic Heuristic Fallback (`_heuristic_score`):**
   If PyTorch is unavailable, a weighted scoring matrix (`WEIGHTS`) computes deterministic baseline competency scores based on evidence category frequency.

---

## 5. Layer 3: Claude Narration Service (`/api/v1/narration/*`)

Layer 3 provides natural language explanations grounded in pre-computed GNN results.

### Guardrailed System Prompt (`services/narration_service.py`)
To prevent LLM hallucination or score alteration, Claude is executed under strict system prompt constraints (`SYSTEM_PROMPT`):
1. **Strict Immutability:** Claude must describe *only* what the JSON output contains. It cannot invent or modify scores.
2. **Provenance Citing:** Must explicitly cite competency names, numeric scores, and confidence values.
3. **No Hype:** Professional analyst tone; no superlatives.

### Endpoints (`routers/narration.py`)
- **`POST /api/v1/narration/describe`**: Takes locked `GenomeData` JSON (or fetches it via `GnnService`), serializes it, and sends it to `claude-3-5-sonnet-20241022` to generate a 3–4 paragraph summary.
- **`POST /api/v1/narration/competency`**: Accepts single competency node parameters (`competencyName`, `gnnScore`, `confidenceInterval`, `topSkills`) and generates a 2–3 sentence explanation for UI popups or detail pages.

---

## 6. Comprehensive Technology Stack Summary

| Dependency | Purpose | Component |
|---|---|---|
| **FastAPI** | High-performance async REST framework | Service API layer |
| **Uvicorn** | ASGI server for running FastAPI | Runtime host |
| **Pydantic / BaseSettings** | Strict data validation & env config | `config.py`, DTOs |
| **PyTorch (`torch`)** | Deep learning framework for GNN message passing | `services/gnn.py` |
| **Sentence-Transformers** | Code & text semantic vector embeddings (`all-MiniLM-L6-v2`) | `services/embedding.py` |
| **HuggingFace Transformers** | Zero-shot classification pipeline (`bart-large-mnli`) | `services/ner.py` |
| **PyTesseract & Pillow** | OCR engine for extracting text from cert images | `services/ocr.py` |
| **pdf2image** | Converts multi-page PDFs to images for OCR scanning | `services/ocr.py` |
| **Neo4j Async Driver** | Graph database connection for knowledge graph | `services/graph_writer.py` |
| **Anthropic SDK** | Official Claude API client (`claude-3-5-sonnet-20241022`) | `services/narration_service.py` |
| **httpx** | Async HTTP client for downloading files from Cloudinary | `services/ocr.py`, `extraction_service.py` |

---

## 7. Re-Running Verification Tests

To verify all 10 FastAPI endpoints across L1, L2, and L3:

```bash
cd apps/ai-service
python test_all_endpoints.py
```
This runs real extraction, GNN tensor construction, Neo4j graph operations, and narration generation.
