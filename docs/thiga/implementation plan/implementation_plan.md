# HIGGS Backend Module Plan — Thiganth's Scope

## What's Already Built (by your senior)

The repo skeleton is solid. Here's what exists:

| Layer | What's there |
|---|---|
| **NestJS API** | `app.module.ts`, `main.ts` — app bootstrap with Swagger, CORS, ValidationPipe, WebSocket adapter |
| **Auth** | Full register/login/refresh/logout flow with JWT + refresh token rotation, bcrypt passwords, Prisma sessions |
| **Evidence** | Upload signature generation, Cloudinary webhook handler, record creation, BullMQ enqueue, status polling |
| **GitHub** | OAuth flow, AES-256-GCM token encryption, repo listing, sync trigger, disconnect |
| **Queue** | `EvidenceProcessor` — picks up jobs, calls AI service, creates Neo4j evidence node, updates Postgres status, emits WebSocket events |
| **WebSocket Gateway** | `HiggsGateway` — user-room tracking, `emitToUser`, `higgs:join` handler |
| **AI Client** | HTTP client to FastAPI service — `extractEvidence`, `triggerGnnRecompute`, `getGenome`, with dev stubs |
| **Prisma Schema** | `User`, `Organization`, `Session`, `EvidenceRecord`, `ExperienceEntry`, `AuditLog`, `IndustryBenchmark` |
| **Neo4j graph package** | Driver + `runQuery`/`runWriteQuery`; queries for `Person`, `EvidenceNode`, `SkillNode`, `CompetencyNode` |
| **Shared types** | Zod schemas for all graph/evidence/user shapes in `@higgs/types` |
| **Infrastructure** | Docker Compose for Postgres, Redis, Neo4j |

---

## What's Missing — Your Work

The backbone is done but several **critical modules and wiring pieces are absent**. Below is everything you need to build, grouped by priority.

---

## Module Breakdown

### 1. 🧩 Experience Module — `apps/api/src/experience/`

**What it does:** CRUD for work/project experience entries. Each entry gets stored in Postgres (`ExperienceEntry` table) AND creates an `EvidenceNode` in Neo4j, then enqueues a BullMQ job for AI scoring.

**Files to create:**
- `experience.module.ts`
- `experience.controller.ts` — `POST /experience`, `GET /experience`, `PUT /experience/:id`, `DELETE /experience/:id`
- `experience.service.ts` — save to Prisma, create Neo4j node, enqueue job
- `dto/create-experience.dto.ts`
- `dto/update-experience.dto.ts`

**Data contract (what frontend expects):**
```json
POST /api/v1/experience
{ "role": "SWE Intern", "company": "Acme", "startDate": "2023-06-01", "isCurrent": false, "description": "...", "skills": ["React", "Node.js"] }
```

---

### 2. 📊 Genome Module — `apps/api/src/genome/`

**What it does:** Exposes the computed capability genome for a user. Reads from Neo4j (via `@higgs/graph`). This is what the frontend `/genome` page hits.

**Files to create:**
- `genome.module.ts`
- `genome.controller.ts` — `GET /genome` (current user), `GET /genome/:userId` (admin)
- `genome.service.ts` — calls `getCapabilityGenome()` + `getPersonEvidenceGraph()` from `@higgs/graph`

**Data contract:**
```json
GET /api/v1/genome
→ { competencies: [...], evidenceCount: 12, overallConfidence: 0.74 }
```

---

### 3. 🏆 Benchmark Module — `apps/api/src/benchmark/`

**What it does:** Returns the 5 industry role benchmarks from Postgres (`IndustryBenchmark` table) and computes the gap between a user's genome and a selected role. Seeds initial benchmark data.

**Files to create:**
- `benchmark.module.ts`
- `benchmark.controller.ts` — `GET /benchmark/roles`, `GET /benchmark/compare/:roleCategory`
- `benchmark.service.ts` — reads `IndustryBenchmark` from Prisma, calls `computeBenchmarkGaps()` from `@higgs/graph`, calls AI client for narration
- `benchmark.seed.ts` — seed script for the 5 role benchmarks

**Data contract:**
```json
GET /api/v1/benchmark/compare/SOFTWARE_ENGINEER
→ { role: "Software Engineer", overallFitScore: 72, gaps: [...], narrative: "..." }
```

---

### 4. 🔗 Graph Sync Wiring — Missing Neo4j calls in existing services

**What it does:** Several existing services create Postgres records but **never write to Neo4j**. This is the most important gap.

**Missing wiring to add:**

| Service | Missing |
|---|---|
| `EvidenceProcessor` | After `createEvidenceNode`, should call `linkEvidenceToSkills()` with the AI extraction skills |
| `EvidenceProcessor` | After GNN recompute, emit `GENOME_RECOMPUTED` WebSocket event |
| `github.service.ts` | `triggerSync` should store repo metadata in the queue payload so the processor can pass it to AI |
| `auth.service.ts` | Already calls `upsertPerson` ✅ — good |

---

### 5. 📌 Constraint Indexes in Neo4j — `packages/graph/src/seed.ts`

**What it does:** Creates Neo4j uniqueness constraints and indexes at startup so queries are fast and safe.

**Cypher constraints to add:**
```cypher
CREATE CONSTRAINT person_userId_unique IF NOT EXISTS FOR (p:Person) REQUIRE p.userId IS UNIQUE;
CREATE CONSTRAINT evidence_id_unique IF NOT EXISTS FOR (e:EvidenceNode) REQUIRE e.id IS UNIQUE;
CREATE CONSTRAINT skill_ontologyRef_unique IF NOT EXISTS FOR (s:SkillNode) REQUIRE s.ontologyRef IS UNIQUE;
CREATE INDEX competency_userId IF NOT EXISTS FOR (c:CompetencyNode) ON (c.userId);
```

---

### 6. 🌱 Benchmark Seed Data — `apps/api/src/benchmark/benchmark.seed.ts`

The 5 role benchmarks need to be seeded in Postgres with real weighted targets for the 8 HIGGS competencies:

| Role | Key competencies |
|---|---|
| Software Engineer | Technical_Depth (high), Systems_Thinking (high), Problem_Solving (high) |
| Data Scientist | Technical_Depth (high), Problem_Solving (high), Business_Thinking (medium) |
| Product Manager | Business_Thinking (high), Communication (high), Leadership_Collaboration (high) |
| UX Designer | Communication (high), Problem_Solving (medium), Business_Thinking (medium) |
| DevOps Engineer | Technical_Depth (high), Systems_Thinking (high), Execution_Capability (high) |

---

### 7. 🔐 WebSocket Auth Guard

**What it does:** The current `HiggsGateway` trusts `client.handshake.auth.userId` — any client can impersonate any user. Add JWT verification on connection.

**Files to modify:**
- `gateway/higgs.gateway.ts` — verify JWT from `handshake.auth.token` on `handleConnection`

---

## Priority Order for Hackathon

```
1. Graph sync wiring (fix EvidenceProcessor to call linkEvidenceToSkills)
2. Experience Module (frontend needs it for ingestion)
3. Benchmark seed + Benchmark Module (frontend needs it for /benchmark page)
4. Genome Module (frontend needs it for /genome page)
5. Neo4j constraint indexes
6. WebSocket auth guard
```

---

## Verification Plan

### Automated
- `pnpm infra:up` → starts Postgres + Redis + Neo4j
- `pnpm db:migrate` → applies schema
- `pnpm dev` → starts API on port 3001
- Hit `http://localhost:3001/api/docs` → Swagger UI shows all endpoints

### Manual
- Register user → check Postgres `users` table + Neo4j `Person` node exists
- Upload evidence via Cloudinary → check BullMQ processes it → Neo4j `EvidenceNode` created with skills linked
- Call `GET /api/v1/genome` → returns competency data
- Call `GET /api/v1/benchmark/compare/SOFTWARE_ENGINEER` → returns gap analysis

> [!IMPORTANT]
> The **contract between backend and frontend** is defined in `packages/types/src/`. All response shapes must conform to the Zod schemas there. Check with Najla before changing any response shape.

> [!NOTE]
> The **AI service (Ramansh)** is at `http://localhost:8000`. Until it's running, the `AiClientService.stubExtraction()` fallback provides synthetic data so you can develop independently.
