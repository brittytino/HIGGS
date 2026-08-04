# ?? HIGGS — Developer Understanding Guide

> *Read this before touching any code. It will save you hours.*

---

## What Is HIGGS?

**HIGGS** stands for **Holistic Intelligence Genome Generation System**.

Think of it like this: your LinkedIn profile is a flat, static snapshot. HIGGS builds a **living, AI-computed "Capability Genome"** — a dynamic model of *what you can actually do*, not just what you claim. It analyses everything — your GitHub commits, your resume, your certificates, your simulation results — and maps all of it into **7 competency dimensions**, scored by a Graph Neural Network (GNN).

The end result? A single score, a radar chart, and a gap analysis that answers the question:

> *"How capable is this person — really — and how do they compare to the industry standard for [Role X]?"*

---

## Who Uses It?

| User Type | What they do |
|---|---|
| **Students / Professionals** | Upload their evidence, track their genome score, benchmark against roles |
| **Companies** | View candidate genomes to make faster, fairer hiring decisions |
| **Institutions** | Monitor cohort-level talent readiness and identify gaps |

---

## The Big Picture — How It Works

Here is the complete journey from "a user uploads a PDF" to "their genome score updates":

```
+-----------------------------------------------------------------+
¦                          USER BROWSER                           ¦
¦              Next.js 16  ·  http://localhost:3000               ¦
+-----------------------------------------------------------------+
                             ¦  REST API calls (JWT Bearer token)
                             ?
+-----------------------------------------------------------------+
¦                       NESTJS API GATEWAY                        ¦
¦              NestJS  ·  http://localhost:3001/api/v1            ¦
¦                                                                 ¦
¦  Auth ? Evidence ? GitHub ? Genome ? Benchmark ? Simulation     ¦
¦                          ¦                                      ¦
¦               BullMQ Queue (Redis)                              ¦
+----------------------------------------------------------------+
               ¦                                   ¦
               ? Queue job                         ? Genome fetch
+--------------------------+        +--------------------------+
¦      FASTAPI AI SERVICE  ¦        ¦        DATABASES          ¦
¦  http://localhost:8000   ¦        ¦                           ¦
¦                          ¦        ¦  PostgreSQL (Prisma)      ¦
¦  Layer 1: Extraction     ¦        ¦  +-- Users                ¦
¦   OCR / NER / Embeddings ¦        ¦  +-- EvidenceRecords      ¦
¦                          ¦        ¦  +-- AuditLogs            ¦
¦  Layer 2: GNN Scoring    ¦        ¦  +-- IndustryBenchmarks   ¦
¦   PyTorch Geometric      ¦        ¦                           ¦
¦   ? 7 competency scores  ¦        ¦  Neo4j (Graph DB)         ¦
¦                          ¦        ¦  +-- Person nodes         ¦
¦  Writes scores ? Neo4j   ¦        ¦  +-- EvidenceNode nodes   ¦
+--------------------------+        ¦  +-- Skill nodes          ¦
                                    ¦  +-- Competency nodes     ¦
                                    ¦                           ¦
                                    ¦  Redis (BullMQ + Cache)   ¦
                                    +--------------------------+
```

---

## The 7 Competency Dimensions

Every professional in HIGGS is scored across **7 vectors** (not just "skills"):

| Dimension | What it measures |
|---|---|
| **Technical Depth** | Mastery of core technical concepts in your domain |
| **Execution Capability** | Ability to deliver working, shipped work |
| **Communication** | Clarity in docs, PRs, writing, and verbal expression |
| **Learning Adaptability** | Speed of picking up new technologies and ideas |
| **Problem Solving** | Decomposing ambiguous problems into solutions |
| **Systems Thinking** | Understanding how components fit into bigger systems |
| **Business Thinking** | Connecting technical work to real business outcomes |

These are computed by the GNN, not self-reported. The AI reads your evidence and infers where you stand.

---

## Project Structure — What Lives Where

```
HIGGS/
+-- apps/
¦   +-- web/              ? Next.js frontend (YOU interact here as a user)
¦   +-- api/              ? NestJS backend (business logic + auth + queues)
¦   +-- ai-service/       ? Python FastAPI (AI extraction + GNN scoring)
¦
+-- packages/
¦   +-- database/         ? Prisma schema + PostgreSQL client (shared)
¦   +-- graph/            ? Neo4j driver + Cypher queries (shared)
¦   +-- types/            ? Shared TypeScript types and Zod schemas
¦   +-- ui/               ? Shared shadcn/ui component library
¦   +-- config/           ? Shared ESLint, TSConfig, Tailwind config
¦
+-- infrastructure/
¦   +-- docker-compose.yml ? Starts PostgreSQL + Neo4j + Redis locally
¦
+-- pnpm-workspace.yaml   ? Monorepo workspace config (Turborepo + pnpm)
```

> **Rule of thumb:** If it is about _displaying_ data ? it is in `apps/web`. If it is about _processing_ data ? it is in `apps/api`. If it is about _understanding_ data with AI ? it is in `apps/ai-service`.

---

## Deep Dive — Each App

### 1. `apps/web` — The Frontend (Next.js 16)

This is what the user sees. Built with **Next.js App Router**, **Tailwind CSS**, and custom SVG components (no chart library — all hand-built radar charts, donut charts, sparklines).

**Key pages:**

| Route | What it shows |
|---|---|
| `/sign-in` `/sign-up` | Auth pages (powered by next-auth / Auth.js v5) |
| `/dashboard` | The main overview — HIGGS Score, Radar Chart, Activity Feed |
| `/genome` | Full 7-dimension capability genome + version history |
| `/evidence` | Upload/view all evidence (resumes, GitHub, certificates) |
| `/benchmark` | Compare genome vs industry role benchmarks |
| `/recommendations` | AI-generated improvement roadmap |
| `/reports` | Export capability reports as PDF |
| `/settings` | GitHub OAuth connection, profile, integrations |

**How data fetching works (important!):**

Pages are **Server Components** — they fetch data directly on the server using the user's JWT token, then pass it to **Client Components** as props. There is no SWR or React Query for the main page loads.

```
page.tsx (Server Component)
  +? fetches from NestJS API using token from session
  +? passes data as props to *.tsx (Client Components)
        +? interactive components (tabs, search, upload)
              +? call fetchWithAuth() for user actions
```

**Key files to know:**
- `src/lib/api.ts` — Server-side typed API client (all the fetch functions)
- `src/lib/auth.ts` — next-auth configuration and session handling
- `src/lib/api-client.ts` — Client-side fetch wrapper (adds JWT auth header)

---

### 2. `apps/api` — The Backend (NestJS)

The NestJS API is the **central hub** of the whole system. It handles everything between the frontend and the databases/AI service.

**Modules (each in its own folder under `src/`):**

| Module | What it does |
|---|---|
| `auth` | JWT login, register, token refresh (bcrypt passwords) |
| `user` | User profile, mode switching, evidence summary, audit log |
| `evidence` | Upload signatures (Cloudinary), webhook handler, list records |
| `github` | OAuth connect/disconnect, repo listing, sync trigger |
| `genome` | Fetches GNN scores from AI service + Neo4j graph, merges them |
| `benchmark` | Compare user genome vs industry role targets |
| `simulation` | Branching workplace scenarios (tests decision-making) |
| `experience` | Manually add work experience records |
| `queue` | BullMQ workers that process evidence jobs asynchronously |
| `gateway` | WebSocket gateway (real-time updates via Socket.io) |
| `ai-client` | HTTP client that talks to the FastAPI AI service |
| `org` | Organisation management (company/institution accounts) |

**API base URL:** `http://localhost:3001/api/v1`

**Swagger docs:** `http://localhost:3001/api/docs` ? use this to explore all endpoints

**Authentication flow:**
1. User logs in ? gets a short-lived **JWT access token** + a **refresh token**
2. Every API request includes `Authorization: Bearer <token>`
3. NestJS verifies the JWT using `JwtAuthGuard`
4. The token's `sub` field contains the user's database ID

---

### 3. `apps/ai-service` — The AI Engine (FastAPI + Python)

This is the "brain". It has two layers:

**Layer 1 — Evidence Extraction** (`/api/v1/extraction/extract`)

When a new piece of evidence is uploaded, NestJS queues a job. The queue worker calls this endpoint. The AI service:
- Runs **OCR** on PDFs (Tesseract)
- Runs **NER** (Named Entity Recognition) to extract skills, technologies, dates
- Generates **code embeddings** for GitHub repositories
- Writes extracted `Skill` and `EvidenceNode` nodes into Neo4j

**Layer 2 — GNN Scoring** (`/api/v1/gnn/recompute`)

Once evidence is in the graph, the GNN reads the full knowledge graph and computes competency scores:
- Traverses the Neo4j graph (Person ? Evidence ? Skills ? Competencies)
- Runs PyTorch Geometric GNN to score each of the 7 competency dimensions
- Writes `Competency` node scores back to Neo4j
- Returns the genome to the NestJS API

> **Phase 1 (current):** The AI service uses deterministic stub logic (rule-based scoring). The real PyTorch GNN model is being integrated in Phase 2.

---

### 4. `packages/database` — PostgreSQL via Prisma

The Prisma schema lives here at `prisma/schema.prisma`.

**What is stored in PostgreSQL:**

| Table | Purpose |
|---|---|
| `users` | User accounts, GitHub OAuth tokens (AES-256 encrypted), mode |
| `evidence_records` | Every piece of uploaded evidence + processing status |
| `experience_entries` | Manually entered work experience |
| `audit_logs` | Full transparency log of every action taken (GDPR-compliant) |
| `sessions` | JWT refresh token sessions |
| `industry_benchmarks` | Weighted competency targets per role |
| `organizations` | Company/Institution accounts |

**Key commands:**
```bash
pnpm db:push          # Push schema changes to DB (no migration file)
pnpm db:generate      # Regenerate Prisma client after schema change
pnpm db:migrate       # Create a migration file (production-safe)
pnpm db:studio        # Open Prisma Studio in browser (visual DB editor)
pnpm --filter @higgs/database seed  # Seed demo user + evidence data
```

---

### 5. `packages/graph` — Neo4j Knowledge Graph

This is what makes HIGGS different from a regular app. Evidence is not just stored in rows — it is stored as a **knowledge graph** in Neo4j.

**Graph structure:**

```
(Person {userId})
    ¦
    +--[HAS_EVIDENCE]--? (EvidenceNode {type: "GITHUB"})
    ¦                        ¦
    ¦                        +--[DEMONSTRATES]--? (Skill {name: "React"})
    ¦                                                ¦
    ¦                                                +--[MAPS_TO]--? (Competency {name: "Technical_Depth", gnnScore: 85})
    ¦
    +--[HAS_EVIDENCE]--? (EvidenceNode {type: "RESUME"})
                             ¦
                             +--[DEMONSTRATES]--? (Skill {name: "System Design"})
```

The GNN traverses this graph up to **6 hops deep** to compute scores. This is what allows HIGGS to understand *why* someone scores 85 in Technical Depth — it can show you the evidence that proved it (provenance).

**Neo4j Browser:** `http://localhost:7474` (login: `neo4j` / `password`)

---

## The Evidence Pipeline — Step by Step

Here is exactly what happens when you click "Upload Resume":

```
1. Browser ? GET /api/v1/evidence/upload-signature
            ? Returns signed Cloudinary upload params

2. Browser ? Cloudinary (direct upload, no backend involved)
            ? Returns { public_id, secure_url }

3. Browser ? POST /api/v1/evidence
             Body: { sourceType, cloudinaryPublicId, ... }
            ? Creates EvidenceRecord in PostgreSQL (status: PENDING)

4. NestJS  ? Adds job to BullMQ "evidence-ingestion" queue (Redis)

5. Queue Worker ? calls FastAPI POST /api/v1/extraction/extract
                  Body: { evidenceRecordId, sourceType, cloudinaryId, userId }

6. FastAPI ? Downloads file from Cloudinary
           ? Runs OCR/NER/embedding extraction
           ? Writes Skill + EvidenceNode nodes to Neo4j
           ? Returns extracted features + skills

7. Queue Worker ? calls FastAPI POST /api/v1/gnn/recompute
                  Body: { userId }

8. FastAPI GNN  ? Reads full graph for userId
                ? Computes 7 competency scores
                ? Writes Competency nodes to Neo4j

9. Queue Worker ? Updates EvidenceRecord status to COMPLETED in PostgreSQL
               ? Sends WebSocket event to browser (real-time update)

10. Browser receives WebSocket event ? re-fetches genome ? UI updates ?
```

---

## GitHub Integration Flow

Users can connect their GitHub account to automatically sync repositories:

```
1. User clicks "Connect GitHub" ? GET /api/v1/github/connect-url
                                 ? Returns GitHub OAuth URL

2. Browser redirects to GitHub ? user approves permissions

3. GitHub redirects back ? GET /api/v1/github/callback?code=xxx&state=xxx

4. NestJS exchanges code for token, AES-256 encrypts it, stores in DB

5. NestJS queues a sync job ? fetches all repos, commits, languages

6. Each repo becomes a GITHUB EvidenceNode in Neo4j
```

---

## Simulations

One unique HIGGS feature: **workplace simulations**. Instead of just analysing past work, users can *demonstrate* skills in real time.

Available scenarios (branching, choose-your-own-path):
- **Incident Response** — Production is down. What do you do?
- **Stakeholder Conflict** — Deadline vs quality trade-off with competing stakeholders
- **Architecture Decision** — Choose between microservices vs monolith under constraints

Each choice is recorded and contributes to your genome as `SimulationEvidence` in Neo4j.

---

## Running the Project Locally

### Prerequisites
- **Node.js** >= 20
- **pnpm** >= 9 (`npm install -g pnpm`)
- **Docker Desktop** running
- **Python** >= 3.11

### Step-by-step

```bash
# 1. Install all dependencies (monorepo)
pnpm install

# 2. Start infrastructure (PostgreSQL + Neo4j + Redis)
pnpm infra:up

# 3. Push database schema + generate Prisma client
pnpm db:push
pnpm db:generate

# 4. Seed demo data (creates demo@higgs.ai / higgs@Demo123!)
pnpm --filter @higgs/database seed

# 5. Start everything (web + api + ai-service)
pnpm dev
```

### Service URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| NestJS API | http://localhost:3001/api/v1 |
| API Swagger Docs | http://localhost:3001/api/docs |
| FastAPI AI Service | http://localhost:8000 |
| FastAPI Docs | http://localhost:8000/api/docs |
| Neo4j Browser | http://localhost:7474 |
| Prisma Studio | run `pnpm db:studio` |

### Demo Login
```
Email:    demo@higgs.ai
Password: higgs@Demo123!
```

---

## Environment Variables

### `apps/web/.env.local`
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<any-random-string>
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### `apps/api/.env`
```env
DATABASE_URL=postgresql://higgs:higgs@localhost:5432/higgs
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=password
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=<secret>
JWT_REFRESH_SECRET=<secret>
AI_SERVICE_URL=http://localhost:8000
CLOUDINARY_CLOUD_NAME=<your-cloud>
CLOUDINARY_API_KEY=<key>
CLOUDINARY_API_SECRET=<secret>
```

---

## Key Technical Decisions (and Why)

| Decision | Why |
|---|---|
| **Neo4j instead of just PostgreSQL** | Competency scores depend on multi-hop relationships between evidence, skills, and competencies. Graph traversal is natural here; SQL joins would be painful. |
| **Separate AI service in Python** | PyTorch, Tesseract, and NLP libraries are Python-native. Keeping it separate lets each service scale independently. |
| **BullMQ for evidence processing** | Processing a PDF takes 5-30 seconds. The user should not wait — we queue it and send a WebSocket update when done. |
| **Cloudinary for file storage** | Direct browser-to-Cloudinary upload means we never proxy large files through our API. The backend only handles signed upload params. |
| **pnpm + Turborepo monorepo** | All packages share types, Prisma client, and graph utilities. Changes to `@higgs/database` rebuild everything that depends on it. |
| **Server Components for page data** | Dashboard data does not need to be stale-while-revalidate or cached on the client. Server fetching is simpler and keeps tokens off the client. |

---

## Common Tasks for New Developers

### Add a new API endpoint
1. Create the method in the relevant `*.service.ts`
2. Add the route in `*.controller.ts`
3. Add Swagger `@ApiOperation` decorator
4. Restart NestJS (`pnpm dev` will hot-reload)

### Add a new frontend page
1. Create `apps/web/src/app/(dashboard)/your-page/page.tsx`
2. Make it `async` if it needs server-side data
3. Import `getYourData()` from `src/lib/api.ts` and call it with `token`
4. Pass data as props to client components

### Add a new API client function
1. Open `apps/web/src/lib/api.ts`
2. Add a typed interface for the response
3. Add a new `async function` using `apiFetch<YourType>()`

### Modify the database schema
1. Edit `packages/database/prisma/schema.prisma`
2. Run `pnpm db:push` (dev) or `pnpm db:migrate` (production-safe)
3. Run `pnpm db:generate` to update the Prisma client
4. Run `pnpm build` in `packages/database` to rebuild the package

### Modify Neo4j queries
1. Open `packages/graph/src/` — all Cypher queries live here
2. Modify or add queries
3. Run `pnpm build` in `packages/graph`

---

## Branching & Git Workflow

```
main          ? Production stable (merge via PR only)
  +-- develop ? Active development (base for feature branches)
        +-- feature/your-feature-name   ? Your work
        +-- fix/bug-description
```

**Commit format (Conventional Commits):**
```
feat: add genome time-travel snapshot endpoint
fix: resolve audit log field name mismatch
chore: update prisma client to 5.23
docs: add understand.md for onboarding
```

---

## Glossary

| Term | Meaning |
|---|---|
| **Genome** | A user's complete AI-computed capability profile across 7 dimensions |
| **GNN** | Graph Neural Network — the AI model that scores competencies |
| **Evidence** | Any piece of information about a user (resume, GitHub repo, certificate) |
| **Evidence Node** | A node in the Neo4j graph representing one piece of evidence |
| **Competency Vector** | One of the 7 dimensions with a score from 0–100 |
| **Genome Confidence** | How certain the AI is about the scores (0–100%) — more evidence = higher confidence |
| **Provenance** | Being able to trace *why* a score is what it is — which evidence caused it |
| **BullMQ** | A Redis-backed queue system for running background jobs |
| **Turborepo** | Monorepo build system that caches and parallelises builds |
| **CUID** | Collision-resistant unique ID — used as database primary keys |

---

> **You are ready.** Start with `pnpm dev`, open http://localhost:3000, and log in with `demo@higgs.ai`. Explore the dashboard, genome, and evidence pages, then open `http://localhost:3001/api/docs` to see all available API endpoints. The code will make a lot more sense after you have seen it working.
