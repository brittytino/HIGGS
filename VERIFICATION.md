# ?? HIGGS — Real-Time Manual Verification Guide & Testing Protocol (A to Z)

> **For Developers & Team Members**: Use this protocol to manually verify, end-to-end, that every service, database, API endpoint, and UI component in the HIGGS platform is operating correctly with real-time dynamic data.

---

## ?? Table of Contents
1. [Overview & Prerequisites](#1-overview--prerequisites)
2. [Pre-Flight System Health Checks](#2-pre-flight-system-health-checks)
3. [Test Suite 1: Authentication & Session Management](#3-test-suite-1-authentication--session-management)
4. [Test Suite 2: Dashboard & Capability Genome Verification](#4-test-suite-2-dashboard--capability-genome-verification)
5. [Test Suite 3: Evidence Processing & Ingestion Pipeline](#5-test-suite-3-evidence-processing--ingestion-pipeline)
6. [Test Suite 4: GitHub Integration & Sync Engine](#6-test-suite-4-github-integration--sync-engine)
7. [Test Suite 5: Benchmark Comparison & Gap Analysis](#7-test-suite-5-benchmark-comparison--gap-analysis)
8. [Test Suite 6: Interactive Workplace Simulations](#8-test-suite-6-interactive-workplace-simulations)
9. [Test Suite 7: Neo4j Knowledge Graph Verification (Cypher Queries)](#9-test-suite-7-neo4j-knowledge-graph-verification-cypher-queries)
10. [Pre-PR Verification Checklist (Dev SOP)](#10-pre-pr-verification-checklist-dev-sop)

---

## 1. Overview & Prerequisites

### Demo Credentials
- **User Email**: `demo@higgs.ai`
- **Password**: `higgs@Demo123!`
- **User Name**: `Alex Mercer`
- **Role Mode**: `STUDENT`

### Core Service Endpoints
- **Next.js Web Frontend**: `http://localhost:3000`
- **NestJS API Gateway**: `http://localhost:3001/api/v1`
- **NestJS Swagger Docs**: `http://localhost:3001/api/docs`
- **FastAPI AI Service**: `http://localhost:8000`
- **FastAPI Docs**: `http://localhost:8000/api/docs`
- **Neo4j Browser**: `http://localhost:7474` (Auth: `neo4j` / `password`)

---

## 2. Pre-Flight System Health Checks

Before running functional tests, verify that all 6 monorepo services and databases are healthy.

### Verification Steps
Run the following health commands or inspect HTTP status:

| Service / Container | Health Endpoint / Command | Expected Theoretical Value |
|---|---|---|
| **PostgreSQL** | `docker exec -it higgs-postgres pg_isready -U higgs` | `accepting connections` |
| **Neo4j DB** | `curl -i http://localhost:7474` | `HTTP/1.1 200 OK` |
| **Redis** | `docker exec -it higgs-redis redis-cli ping` | `PONG` |
| **NestJS API** | `curl http://localhost:3001/api/v1/user/profile` (unauthenticated) | `HTTP 401 Unauthorized` |
| **FastAPI AI Engine** | `curl http://localhost:8000/api/v1/health` | `{"status": "healthy"}` |
| **Next.js Frontend** | `curl -I http://localhost:3000` | `HTTP/1.1 200 OK` |

---

## 3. Test Suite 1: Authentication & Session Management

### Test 1.1: Demo User Sign-In
- **Action**: Navigate to `http://localhost:3000/sign-in`. Enter `demo@higgs.ai` and `higgs@Demo123!`. Click **Sign In**.
- **Expected Outcome**:
  - Redirects to `http://localhost:3000/dashboard`.
  - HTTP POST to `/api/auth/callback/credentials` returns `302 Found`.
  - Session cookie (`next-auth.session-token` or `__Secure-next-auth.session-token`) is set.
  - User greeting displays: **"Good morning, Alex Mercer!"**.

### Test 1.2: Invalid Credentials Handling
- **Action**: Attempt sign-in with `demo@higgs.ai` and wrong password `wrongpass`.
- **Expected Outcome**:
  - Sign-in fails with clean error notification: *"Invalid email or password"*.
  - User remains on `/sign-in` without unhandled application crash.

### Test 1.3: Unauthenticated Route Protection
- **Action**: Open an Incognito window and directly navigate to `http://localhost:3000/dashboard`, `/genome`, `/evidence`, `/benchmark`.
- **Expected Outcome**:
  - Next.js middleware automatically intercepts request and redirects to `http://localhost:3000/sign-in`.

---

## 4. Test Suite 2: Dashboard & Capability Genome Verification

### Test 2.1: Dynamic Dashboard KPI Panel
- **Action**: View top header stats on `/dashboard`.
- **Expected Theoretical Values**:

| Metric Panel | Theoretical Value Range | Verification Criteria |
|---|---|---|
| **HIGGS SCORE™** | `750` – `880` / 1000 | Computed as `(average GNN competency score) × 10`. Status badge: `"Industry Ready"`. |
| **GENOME CONFIDENCE** | `70%` – `90%` | Label: `"High"` or `"Very High"`. Reflects 8 verified evidence sources. |
| **INDUSTRY MATCH** | `75%` – `85%` | Average match across active mapped role competencies. |
| **GENOME VERSION** | `v1` or `v2` | Updated timestamp displays recent valid date. |

### Test 2.2: Capability Genome Overview (7 Vectors)
- **Action**: Navigate to `http://localhost:3000/genome`. Inspect the SVG Radar Chart and Competency Vector list.
- **Expected Theoretical Values**:

| Competency Dimension | Expected Score Range | Expected Score Label |
|---|---|---|
| **Technical Depth** | `80` – `90` / 100 | Expert / Advanced |
| **Execution Capability** | `80` – `88` / 100 | Advanced |
| **Problem Solving** | `85` – `95` / 100 | Expert |
| **Learning Adaptability** | `88` – `95` / 100 | Expert |
| **Communication** | `70` – `80` / 100 | Advanced |
| **Systems Thinking** | `75` – `82` / 100 | Advanced |
| **Business Thinking** | `65` – `75` / 100 | Intermediate |

### Test 2.3: Genome Recomputation
- **Action**: On `/genome`, click **Recompute Genome**.
- **Expected Outcome**:
  - Button state updates to *"Computing..."* with a spinning loader.
  - Makes `POST /api/v1/gnn/recompute` request to NestJS/FastAPI.
  - UI updates upon completion with refreshed timestamp and toast notification.

---

## 5. Test Suite 3: Evidence Processing & Ingestion Pipeline

### Test 3.1: Evidence Feed & Timeline
- **Action**: Navigate to `http://localhost:3000/evidence`.
- **Expected Outcome**:
  - Displays **8 seeded evidence items** in the timeline feed (GitHub repos, Resume PDF, AWS Certificate, Project Doc, GCP Cert).
  - Status badges display `COMPLETED` (green) or `PROCESSING` (amber).
  - Evidence Quality Meter displays `~88% - 100%`.

### Test 3.2: Direct Cloudinary File Upload Integration
- **Action**: Click **Upload Evidence** ? Select any sample PDF/Doc file (`sample_resume.pdf`).
- **Network Verification Flow**:
  1. Frontend requests signature: `GET /api/v1/evidence/upload-signature?evidenceType=DOCUMENT`
     - *Theoretical Response*: `{ signature: "...", timestamp: 172..., apiKey: "...", folder: "..." }`
  2. Frontend posts file directly to Cloudinary: `POST https://api.cloudinary.com/v1_1/<cloud_name>/auto/upload`
     - *Theoretical Response*: `{ public_id: "...", secure_url: "https://res.cloudinary.com/..." }`
  3. Frontend posts record metadata: `POST /api/v1/evidence`
     - *Theoretical Response*: `{ id: "cuid...", sourceType: "DOCUMENT", status: "PENDING" }`

### Test 3.3: Asynchronous BullMQ & AI Extraction Pipeline
- **Action**: Monitor backend terminal logs when uploading evidence.
- **Expected Terminal Sequence**:
  ```text
  [EvidenceService] Enqueued BullMQ job process-evidence #<job_id>
  [QueueProcessor] Processing evidence <record_id> for user <user_id>
  [AiClientService] Calling FastAPI /api/v1/extraction/extract
  [GraphService] Created (EvidenceNode)-[:DEMONSTRATES]->(Skill) in Neo4j
  [QueueProcessor] Job <job_id> completed successfully. Status -> COMPLETED
  ```

---

## 6. Test Suite 4: GitHub Integration & Sync Engine

### Test 4.1: OAuth Authorization Link Generation
- **Action**: Navigate to `http://localhost:3000/settings` or click **Connect GitHub** on `/evidence`.
- **Expected Outcome**:
  - Triggers `GET /api/v1/github/connect-url`.
  - Returns GitHub OAuth URL containing `client_id`, `scope=user,repo`, and secure `state`.

### Test 4.2: Repository Sync Trigger
- **Action**: Trigger repository sync via API or UI button.
- **Expected Outcome**:
  - `POST /api/v1/github/sync` returns `{ status: "sync_queued", message: "Repository sync initiated" }`.
  - BullMQ processes repos and persists `GITHUB` evidence nodes into Neo4j graph.

---

## 7. Test Suite 5: Benchmark Comparison & Gap Analysis

### Test 5.1: Benchmark Role Selection
- **Action**: Navigate to `http://localhost:3000/benchmark`. Open Target Role dropdown.
- **Expected Outcome**:
  - Dropdown populated from `GET /api/v1/benchmark/roles`.
  - Roles list includes: *Lead Frontend Engineer*, *Full Stack Architect*, *Senior Backend Engineer*, *AI/ML Specialist*.

### Test 5.2: Role Comparison Execution
- **Action**: Select **Senior Backend Engineer** and click **Run Comparison**.
- **Expected Theoretical Values**:

| Metric / Output | Expected Value |
|---|---|
| **API Endpoint** | `GET /api/v1/benchmark/compare/backend` |
| **Match Score** | `80%` – `86%` (`"Strong Match"`) |
| **Gap Item 1 (System Design)** | Target: `85`, Current: `78` ? Gap: `-7 pts` |
| **Gap Item 2 (Cloud & DevOps)** | Target: `80`, Current: `68` ? Gap: `-12 pts` |
| **Gap Item 3 (Algorithms)** | Target: `80`, Current: `84` ? Gap: `+4 pts` |
| **Role Fit Insight** | Concise AI narrative generated outlining key strengths and growth areas. |

---

## 8. Test Suite 6: Interactive Workplace Simulations

### Test 6.1: Scenario Listing & Session Start
- **Action**: Send HTTP requests via Swagger (`http://localhost:3001/api/docs`) or frontend component:
  1. `GET /api/v1/simulation/scenarios`
  2. `POST /api/v1/simulation/start` with `{ "scenarioId": "scenario_prod_incident" }`
- **Expected Theoretical Values**:
  - Returns scenario list covering *Incident Response*, *Stakeholder Conflict*, and *Architecture Decision*.
  - Start returns session object: `{ sessionId: "sim_...", currentStep: 1, prompt: "Production database CPU spiked to 99%..." }`.

### Test 6.2: Decision Choice & Skill Outcome
- **Action**: Submit choice via `POST /api/v1/simulation/choice`:
  ```json
  { "sessionId": "sim_...", "choiceId": "s1_c1" }
  ```
- **Expected Outcome**:
  - Returns step feedback, skill impact points (e.g. `+10 Execution_Capability`), and next decision step.
  - On final decision, status transitions to `COMPLETED` and creates a `SIMULATION` `EvidenceNode` in Neo4j.

---

## 9. Test Suite 7: Neo4j Knowledge Graph Verification (Cypher Queries)

Team members can verify graph integrity directly in the Neo4j Browser (`http://localhost:7474`).

### Query 1: Verify Person Node & Evidence Counts
```cypher
MATCH (p:Person {userId: "demo-user-id"})-[r:HAS_EVIDENCE]->(e:EvidenceNode)
RETURN p.userId AS User, e.sourceType AS Source, e.cloudinaryUrl AS URL, count(r) AS Count;
```
- **Expected Theoretical Value**: 8 records returned matching seeded evidence types (`GITHUB`, `RESUME`, `CERTIFICATE`, `PROJECT_DOC`).

### Query 2: Trace Provenance (Person ? Evidence ? Skill ? Competency)
```cypher
MATCH (p:Person)-[:HAS_EVIDENCE]->(e:EvidenceNode)-[:DEMONSTRATES]->(s:Skill)-[:MAPS_TO]->(c:Competency)
RETURN p.userId, e.sourceType, s.name, c.name, c.gnnScore
LIMIT 15;
```
- **Expected Theoretical Value**: Full 4-hop paths connecting user evidence to GNN competency scores.

### Query 3: Industry Benchmark Nodes
```cypher
MATCH (b:BenchmarkRole)-[r:REQUIRES]->(c:Competency)
RETURN b.roleName, c.name, r.targetScore;
```
- **Expected Theoretical Value**: Benchmark target scores populated across 7 competency vectors.

---

## 10. Pre-PR Verification Checklist (Dev SOP)

Before creating or approving any Pull Request, every developer MUST run and verify the following sequence:

```bash
# 1. TypeCheck & Lint Workspace
pnpm typecheck
pnpm lint

# 2. Database Schema Push & Seed Verification
pnpm --filter @higgs/database push
pnpm --filter @higgs/database seed

# 3. Production Build Test
pnpm --filter web build

# 4. Verify dev server boots cleanly
pnpm dev
```

- [x] All 15 Next.js App routes compile cleanly with zero TypeScript errors.
- [x] Sign-in with `demo@higgs.ai` completes without runtime errors.
- [x] Dashboard radar overview renders 7 live competency vectors.
- [x] Evidence feed displays timeline items with valid status badges.
- [x] Benchmark role selection calculates dynamic match scores and gap analysis.
- [x] Neo4j graph nodes match PostgreSQL evidence records.

---
*HIGGS.AI Engineering Team — Standard Operating Procedure*
