# Project HIGGS
## HIGGS — Holistic Intelligence Genome Generation System

**Holistic Intelligence Genome Generation System - A multimodal AI architecture for constructing dynamic Professional Genomes from heterogeneous professional evidence.**

---

## 0. What HIGGS Is Not (Positioning, Stated Explicitly)

Before the architecture — because positioning drives every technical decision below:

- **HIGGS is not an ATS.** An ATS filters resumes against keywords and pushes candidates through a pipeline. HIGGS does not filter or reject — it **computes a capability model** of a person that exists independently of any single job application.
- **HIGGS is not "a Gen AI wrapper."** HIGGS does not exist to call a foundation model with a clever prompt and return prose. The intelligence lives in a **proprietary Capability Inference Model (CIM)** — a knowledge-graph-grounded, graph-neural-network-scored, ontology-constrained system. LLMs are used in exactly one place: converting an already-computed, already-scored, already-cited result into natural language. The scoring itself is never delegated to an LLM's free-text judgment.
- **HIGGS is not an assessment platform.** There are no timed tests, no MCQs, no pass/fail gates. Every interaction — uploading a certificate, connecting a GitHub account, walking through a live simulation — is a **living, explorable experience** that continuously feeds a person's capability model. Nothing about HIGGS says "test." Everything about HIGGS says "discover."

What HIGGS *is*: a **proprietary AI capability computation engine** that ingests multi-modal evidence, builds a structured graph of what a person has actually done, benchmarks that graph against real industry role standards, and renders the result as an interactive, dynamic, continuously-updating model — not a scorecard, not a report card, not a resume replacement.

---

## 1. Core Concept: The Capability Inference Model (CIM)

The CIM is HIGGS's proprietary core — the thing that is genuinely defensible IP, distinct from prompting a foundation model.

**Architecture of the CIM (three layers, not one LLM call):**

```mermaid
flowchart TB
    subgraph L1["Layer 1 — Evidence Understanding (Proprietary Extraction Models)"]
        A1["Fine-tuned NER/classification models per evidence type"]
        A2["Code-understanding embedding model (repo → skill vector)"]
        A3["OCR + document-structure model (certifications)"]
        A4["Experience/role-history normalizer"]
    end

    subgraph L2["Layer 2 — Structural Reasoning (Knowledge Graph + GNN)"]
        B1["Ontology-constrained Knowledge Graph (Neo4j)"]
        B2["Graph Neural Network — Capability Propagation Model"]
        B3["Cross-evidence Consistency Engine"]
    end

    subgraph L3["Layer 3 — Narration (LLM, constrained)"]
        C1["Explanation Generator — grounded strictly in Layer 2 output"]
        C2["No free-form scoring permitted at this layer"]
    end

    L1 --> L2 --> L3
```

**Why this matters technically:**
- Layer 1 converts raw evidence (a GitHub repo, a scanned certificate, a project PDF) into structured, typed feature vectors — this is domain-specific model work, not prompting.
- Layer 2 is where scoring actually happens: a **Graph Neural Network** propagates confidence across the evidence graph (a skill claimed in a resume gains confidence when a connected GitHub repo shows the same skill in practice; it loses confidence when isolated with no corroborating node). This is a trainable, improvable, proprietary model — the more evidence HIGGS processes across users, the better the propagation weights get.
- Layer 3 (LLM) is only allowed to *describe* what Layer 2 already computed. It cannot invent a score. This constraint is enforced structurally (the LLM is given the graph output as a locked JSON payload and instructed to narrate, not evaluate) — this is the difference between "an AI wrapper" and "a proprietary model with an AI-generated explanation layer."

---

## 2. Evidence Sources — Full Ingestion Design

HIGGS accepts five evidence types. Each has its own extraction pipeline feeding the same knowledge graph.

### 2.1 File Upload — Cloudinary
- All user-uploaded files (resumes, portfolios, project write-ups, certificate images/PDFs) are uploaded directly from the browser to **Cloudinary** via signed upload presets (no file ever transits HIGGS's own servers unprocessed — reduces backend load and attack surface).
- Cloudinary handles: format normalization (HEIC → PNG, multi-page PDF splitting), automatic image optimization, and generates the stable `public_id` used as the evidence node's storage reference in the graph.
- On upload-complete webhook, Cloudinary notifies HIGGS's ingestion service, which enqueues the extraction job — **fully async, event-driven**, nothing blocks the UI.

### 2.2 GitHub Repository Connection — Token-Based
- User connects via a **GitHub OAuth App** (not a raw PAT paste — token is exchanged and stored encrypted server-side, scoped to `repo:read` and `read:user` only).
- On connect, HIGGS pulls: repository list, commit history, language breakdown, README content, PR/issue activity, and commit message patterns.
- A **code-understanding embedding model** processes representative code samples (not full repos — sampled diffs and key files) to generate a "demonstrated skill" vector per repository, distinct from the language tags GitHub reports natively.
- Commit **cadence and pattern analysis** (not just volume) feeds Execution Capability and Adaptability nodes — e.g., how someone responds to a failed CI run, how they refactor, how they write commit messages, is itself evidence.
- Token can be revoked by the user at any time from their dashboard; revocation immediately halts future syncs but does not delete already-computed graph nodes (evidence provenance is preserved, re-verification is flagged).

### 2.3 Project Document Upload (User-Provided)
- Free-form project write-ups, case studies, design docs — uploaded via Cloudinary, parsed with a **document-structure model** that identifies problem statement, approach, outcome, and metrics sections independent of formatting.
- These documents are weighted highly for **Business Thinking** and **Communication** competencies since they represent self-directed articulation of work, not just output.

### 2.4 Certification Upload — OCR Pipeline
- Certificate images/PDFs go through a dedicated **OCR + structured extraction pipeline**: text extraction (OCR engine) → field parser (issuer, credential name, issue date, expiry, credential ID) → **verification layer** that cross-checks extracted issuer/credential ID against known issuer verification APIs/patterns where available (e.g., AWS, Google Cloud, Coursera, Microsoft credential verification endpoints), flagging unverifiable certificates as lower-confidence evidence rather than rejecting them outright.
- Certification nodes connect directly to specific competency/skill nodes in the ontology (e.g., "AWS Solutions Architect" → maps to Systems Thinking + specific technical skill nodes with a defined base-confidence weight).

### 2.5 Experience
- Structured work-history input (role, company, duration, responsibilities) captured through an **interactive timeline builder** (not a static form) — as the user adds a role, HIGGS's ontology mapper suggests likely-relevant skill/competency nodes in real time based on role title + description, which the user can confirm, edit, or reject (human-in-the-loop graph construction — increases both accuracy and user trust).
- Experience nodes are the lowest base-confidence evidence type by design (self-reported, unverifiable at scale) but gain confidence rapidly when corroborated by GitHub activity or project documents from the same period.

---

## 3. The Knowledge Graph — Structural Core

Every evidence source resolves into the same graph schema. This is what makes cross-evidence benchmarking possible.

```mermaid
erDiagram
    PERSON ||--o{ EVIDENCE_NODE : produces
    EVIDENCE_NODE ||--o{ SKILL_NODE : "DEMONSTRATES"
    SKILL_NODE ||--o{ COMPETENCY_NODE : "CONTRIBUTES_TO"
    COMPETENCY_NODE ||--o{ ROLE_BENCHMARK : "COMPARED_AGAINST"
    EVIDENCE_NODE ||--o{ EVIDENCE_NODE : "CORROBORATES"
    ROLE_BENCHMARK ||--o{ INDUSTRY_STANDARD : "DERIVED_FROM"

    PERSON {
        uuid id
        string mode "company | institution"
    }
    EVIDENCE_NODE {
        uuid id
        string source_type "cloudinary_file | github | project_doc | certification | experience"
        string cloudinary_public_id
        jsonb extracted_features
        float base_confidence
        timestamp captured_at
    }
    SKILL_NODE {
        uuid id
        string skill_name
        string ontology_ref
    }
    COMPETENCY_NODE {
        uuid id
        string competency_name
        float gnn_score
        float confidence_interval
    }
    ROLE_BENCHMARK {
        uuid id
        string role_name
        jsonb weighted_competency_targets
        timestamp benchmark_updated_at
    }
```

**Key property:** every edge in this graph is typed and weighted, and every weight is stored — nothing is a black-box similarity score. When the platform says "this person's Systems Thinking is 78% with high confidence," that number is a computed graph property, traceable to specific nodes, not an LLM's assertion.

---

## 4. Dual-Mode Operation: Company Mode vs Institution Mode

HIGGS operates in two distinct, dynamically-switchable modes — same core engine, different benchmark targets and different consuming audience.

### 4.1 Company Mode
- Organizations connect HIGGS to evaluate talent (internal mobility, hiring pipelines, workforce planning) against **role-specific industry benchmarks**.
- Company admins define which of the top industry roles matter to them; HIGGS surfaces a **live comparison view**: candidate/employee capability graph overlaid on the role benchmark graph, with gap areas highlighted interactively (click a gap → see exactly which evidence would close it).
- Aggregate, anonymized view available: **Workforce Capability Heatmap** across a whole team/org, dynamically recalculated as employees add evidence — not a static annual review artifact.

### 4.2 Institution / Student Mode
- Universities/bootcamps connect HIGGS so students build a capability graph *throughout* their program, benchmarked continuously against real industry role standards (not a syllabus-based grade).
- Institutions get a **cohort-level dynamic dashboard**: which competencies the cohort is trending strong/weak in, updated as students upload projects, connect GitHub, complete simulations — this becomes a live curriculum feedback loop, not a one-time report.
- Students get an individual, explorable genome from day one of enrollment, so "industry readiness" is visible and improvable in real time rather than discovered at graduation.

Mode is set at account creation but the **underlying CIM is identical** — only the benchmark target and the aggregation/reporting surface differ. This is important architecturally: one proprietary model, two go-to-market surfaces.

---

## 5. Industry Benchmark Engine

HIGGS maintains **dynamic, continuously-updated benchmark graphs** for the top 5 highest-demand professional roles (initial set, expandable):

1. **Software Engineer**
2. **Data Scientist / Data Analyst**
3. **Product Manager**
4. **UI/UX Designer**
5. **Cloud / DevOps Engineer**

**How a benchmark is built (and kept dynamic, not static):**
- Each role benchmark is itself a graph of expected competency weightings, **continuously recalculated** from an aggregated, anonymized pool of high-performing evidence graphs already in the system for that role, combined with structured signal ingestion from public labor-market/skill-demand data sources.
- Benchmarks are **versioned and timestamped**, not hardcoded — as the aggregate evidence pool shifts (e.g., more Cloud Engineers show Kubernetes evidence over time), the benchmark's weighted competency targets shift with it. There is no static rubric anyone maintains by hand.
- A person's or cohort's capability graph is compared against the *current* benchmark version at query time, always — comparisons are never against a stale snapshot.

**Multi-file AI benchmarking:** when a person has multiple evidence sources (say, 3 GitHub repos, 2 certifications, 1 project doc), the CIM doesn't score each file independently and average them — the GNN processes the **entire evidence subgraph simultaneously**, so corroboration and contradiction across files directly affect the output score. This is the "multiple files benchmark with AI system" behavior: benchmarking is a joint computation over all evidence at once, re-run every time new evidence is added.

---

## 6. The Interactive Experience Layer

Every part of HIGGS is designed to be explored, not read.

| Touchpoint | Interactive Behavior |
|---|---|
| **Capability Genome Dashboard** | Live radar/graph visualization; clicking any competency node expands into its supporting evidence subgraph, with each evidence node clickable back to the original file/repo/certificate |
| **Evidence Timeline** | Drag-through timeline of all evidence chronologically; dynamically re-renders the genome as of any past date — "what did my capability graph look like 6 months ago?" |
| **Benchmark Comparison View** | Overlay of personal graph vs. role benchmark graph; gap areas are interactive hotspots showing exactly what evidence type would move the score |
| **Live Simulation Experience** | Not a quiz — an open-ended, branching workplace scenario where the person's choices, questions to simulated stakeholders, and reasoning path are captured as graph evidence in real time |
| **GitHub Sync View** | Live-updating panel showing newly detected commits/repos being parsed into evidence in real time (streamed via WebSocket) |
| **Institution/Company Dashboards** | Fully filterable, drill-down cohort/workforce views — no static PDF export as the primary artifact; PDF/export is a secondary derived output, not the product |

Nothing in the product is a fixed report generated once and left static. Every view re-queries the live graph on load.

---

## 7. Full Application Flow (Evidence → Genome → Benchmark)

```mermaid
flowchart TD
    START(["User signs up — selects mode: Company or Institution/Student"]) --> CONNECT["Connect Evidence Sources"]

    CONNECT --> UP1["Upload files via Cloudinary\n(resume, portfolio, project docs, certificates)"]
    CONNECT --> UP2["Connect GitHub via OAuth token"]
    CONNECT --> UP3["Add experience via interactive timeline builder"]

    UP1 --> OCR["OCR + Document Structure Extraction"]
    UP1 --> DOCX["Project Document Parser"]
    UP2 --> CODEEMB["Code Understanding Embedding Model"]
    UP3 --> EXPNORM["Experience Normalizer + Ontology Mapper"]

    OCR --> GRAPH["Knowledge Graph Ingestion"]
    DOCX --> GRAPH
    CODEEMB --> GRAPH
    EXPNORM --> GRAPH

    GRAPH --> SIM["Live Simulation Experience\n(branching, open-ended, real-time captured)"]
    SIM --> GRAPH

    GRAPH --> GNN["Graph Neural Network — Capability Propagation"]
    GNN --> CONSIST["Cross-Evidence Consistency Engine"]
    CONSIST --> GENOME["Capability Genome (dynamic, versioned)"]

    GENOME --> BENCH["Industry Benchmark Engine\n(Top 5 Role Graphs, continuously updated)"]
    BENCH --> COMPARE["Live Benchmark Comparison"]

    COMPARE --> MODEBRANCH{"Mode?"}
    MODEBRANCH -->|Company| CVIEW["Workforce Capability Heatmap\n+ Gap-to-Role Interactive View"]
    MODEBRANCH -->|Institution| IVIEW["Cohort Dynamic Dashboard\n+ Individual Student Genome"]

    CVIEW --> NARRATE["LLM Narration Layer\n(explains graph output only, no scoring authority)"]
    IVIEW --> NARRATE

    NARRATE --> UI["Interactive Genome Dashboard\n(all views live-query the graph, no static reports)"]

    UI --> NEWEVIDENCE["Any new evidence added at any time"]
    NEWEVIDENCE --> GRAPH
```

**Key architectural property:** this is a **closed loop, not a pipeline that terminates**. New evidence at any point re-triggers graph ingestion → GNN scoring → benchmark comparison → dashboard update, automatically, without the user needing to "regenerate a report." This is what "no static, everything dynamic" means at the system level.

---

## 8. Technical Stack

### 8.1 Frontend
- **Next.js 14 (App Router)** — Server Components for the dashboard shell, Client Components for all interactive graph/visualization surfaces.
- **Server Actions** for evidence-metadata mutations (experience entries, mode switching, GitHub disconnect).
- **WebSocket / Server-Sent Events** for live GitHub sync, live simulation state, live graph-recomputation status.
- **D3.js / Cytoscape.js** for the actual knowledge-graph visualization (not a generic chart library — need real force-directed graph rendering for the evidence-subgraph drill-down).
- **Tailwind CSS + shadcn/ui** for interface components.

### 8.2 Backend / Orchestration
- **Node.js (NestJS)** — API gateway, auth, Cloudinary webhook receivers, GitHub OAuth token exchange/storage.
- **Python (FastAPI)** — hosts the CIM: extraction models, embedding services, GNN inference service, consistency engine.
- **BullMQ + Redis** — async job orchestration for every extraction/ingestion task; GNN recomputation triggered as a queued job whenever the evidence graph changes for a person.

### 8.3 AI / ML Layer (Proprietary Core)
- **Custom fine-tuned NER/classification models** per evidence type (resume field extraction, certificate field extraction, experience-to-ontology mapping).
- **Code-understanding embedding model** for GitHub evidence (fine-tuned/adapted embedding model over code + commit metadata).
- **OCR engine** (Tesseract / cloud OCR API) + structured field parser for certifications.
- **Graph Neural Network** (PyTorch Geometric) — the actual capability-scoring model, trained/retrained on the aggregate evidence-to-outcome dataset as it grows.
- **LLM narration layer** — strictly constrained to describe locked, pre-computed JSON graph output; never given scoring authority.

### 8.4 Data Layer
- **Neo4j AuraDB** — the knowledge graph (evidence, skills, competencies, benchmarks) — the system of record for everything.
- **PostgreSQL** — user accounts, mode settings, org/institution structures, GitHub token storage (encrypted), audit logs.
- **Cloudinary** — all raw file storage, transformation, and delivery.
- **Redis** — queues, cache, live session state for WebSocket connections.

### 8.5 Integrations
- **GitHub OAuth App** — token-based repo connection (scoped, revocable).
- **Certificate issuer verification APIs** (where available) — AWS/GCP/Microsoft/Coursera-style credential verification.
- **Labor-market/skill-demand data feeds** — inputs to keep the Industry Benchmark Engine dynamic rather than hand-maintained.

### 8.6 Infra
- **Vercel** — Next.js hosting.
- **Docker + Kubernetes (or Fly.io for smaller scale)** — Python AI services, GNN inference service.
- **GitHub Actions** — CI/CD.
- **Sentry + PostHog** — monitoring and product analytics on graph/dashboard interaction patterns.

---

## 9. Security & Trust Considerations

- **GitHub tokens** encrypted at rest, scoped minimally, revocable instantly, never logged in plaintext.
- **Cloudinary uploads** use signed, time-limited upload presets — no open upload endpoints.
- **Certification verification** is additive confidence, not a gate — unverifiable certificates are still accepted as evidence, just weighted lower, avoiding false rejection of legitimate but unverifiable credentials.
- **Evidence provenance is permanent** — even if a user disconnects GitHub or deletes a file, the graph retains a provenance record (with the underlying file removed) so score history remains explainable rather than silently changing.
- **No competency score is ever LLM-generated** — this is both a trust property and a technical constraint enforced by the Layer 3 narration boundary described in Section 1.

---

## 10. What Makes This Genuinely Proprietary IP

To be explicit, since this is the core differentiation the product should lead with:

1. **The ontology** — the mapping schema connecting raw evidence types (a commit, a certificate field, a project section) to a fixed competency taxonomy — is a maintained, versioned asset, not a prompt.
2. **The Graph Neural Network** — trained on aggregate (anonymized) evidence-to-outcome data across the platform's user base — improves with scale in a way a prompt-based system structurally cannot.
3. **The dynamic Industry Benchmark Engine** — continuously recomputed from real aggregate evidence + labor market signal, not a static rubric anyone wrote once.
4. **The Cross-Evidence Consistency Engine** — joint, simultaneous scoring across all of a person's evidence rather than per-file scoring — this is the "multi-file AI benchmarking" behavior and is a genuine modeling problem, not a prompting problem.
5. **The narration boundary** — LLMs are architecturally prevented from generating scores, which is both a differentiator from "Gen AI wrapper" competitors and a real trust/auditability property enterprises and institutions will require before adopting this for real decisions.
