# HIGGS Backend — Implementation Walkthrough

## Summary of Changes

All 7 backend modules/fixes have been implemented. Here's exactly what was done and where.

---

## 1. Graph Wiring Fix — `EvidenceProcessor`

**File:** [evidence.processor.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/queue/evidence.processor.ts)

**What changed:**
- After `createEvidenceNode()`, now calls `linkEvidenceToSkills()` with the AI extraction results — this was the critical missing step that connects `EvidenceNode → SkillNode` edges in Neo4j (the GNN reads these)
- After GNN recompute, emits a `GENOME_RECOMPUTED` WebSocket event so Najla's frontend can auto-refresh the genome radar chart without polling

```
BEFORE: EvidenceNode created → GNN triggered (nothing for GNN to read)
AFTER:  EvidenceNode created → SkillNodes linked → GNN triggered → frontend notified
```

---

## 2. Experience Module — `apps/api/src/experience/`

**Files created:**
- [create-experience.dto.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/experience/dto/create-experience.dto.ts)
- [update-experience.dto.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/experience/dto/update-experience.dto.ts)
- [experience.service.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/experience/experience.service.ts)
- [experience.controller.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/experience/experience.controller.ts)
- [experience.module.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/experience/experience.module.ts)

**API endpoints:**
| Method | Path | Description |
|---|---|---|
| `POST` | `/api/v1/experience` | Create experience entry |
| `GET` | `/api/v1/experience` | List all entries for user |
| `GET` | `/api/v1/experience/:id` | Get single entry |
| `PUT` | `/api/v1/experience/:id` | Update entry |
| `DELETE` | `/api/v1/experience/:id` | Delete entry |

**Design note:** Self-reported skills get `demonstratedConfidence: 0.5` in Neo4j — lower than GitHub-backed evidence. This is intentional: the GNN will boost the score only when multiple evidence sources corroborate the same skill.

---

## 3. Benchmark Module — `apps/api/src/benchmark/`

**Files created:**
- [benchmark.seed.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/benchmark/benchmark.seed.ts)
- [benchmark.service.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/benchmark/benchmark.service.ts)
- [benchmark.controller.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/benchmark/benchmark.controller.ts)
- [benchmark.module.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/benchmark/benchmark.module.ts)

**API endpoints:**
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/benchmark/roles` | List all 5 role benchmarks |
| `GET` | `/api/v1/benchmark/compare/:roleCategory` | Gap analysis for user vs. role |

**Seed data:** 5 roles × 8 competencies with researched weights. Role categories: `SOFTWARE_ENGINEER`, `DATA_SCIENTIST`, `PRODUCT_MANAGER`, `UX_DESIGNER`, `DEVOPS_ENGINEER`.

**Fit score formula:**
```
overallFitScore = round(Σ(weight × clamp(currentScore / targetScore, 0, 1)) × 100)
```
Gaps are returned sorted worst-first so the frontend can highlight the most critical areas.

---

## 4. Genome Module — `apps/api/src/genome/`

**Files created:**
- [genome.service.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/genome/genome.service.ts)
- [genome.controller.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/genome/genome.controller.ts)
- [genome.module.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/genome/genome.module.ts)

**API endpoints:**
| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/genome` | Full genome for current user |
| `GET` | `/api/v1/genome/evidence` | Evidence subgraph for D3 drill-down |
| `GET` | `/api/v1/genome/:userId` | Admin view (COMPANY/INSTITUTION mode only) |

**Design note:** AI service scores take precedence. Neo4j always provides the evidence provenance graph. Falls back cleanly if AI service is offline.

---

## 5. Neo4j Constraint Indexes — `packages/graph/src/`

**Files created/modified:**
- [constraints.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/packages/graph/src/constraints.ts) — 3 uniqueness constraints + 5 performance indexes
- [index.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/packages/graph/src/index.ts) — exports `initGraphConstraints`

**Constraints:**
- `Person.userId` — unique (prevents duplicate person nodes on re-registration)
- `EvidenceNode.id` — unique (Postgres ID as graph ID, must be 1:1)
- `SkillNode.ontologyRef` — unique (skills are MERGE'd by ontology ref)

**Indexes:** `CompetencyNode.userId`, `CompetencyNode.competencyName`, `EvidenceNode.sourceType`, `EvidenceNode.capturedAt`, `SkillNode.category`

---

## 6. WebSocket JWT Auth — `gateway/`

**Files modified:**
- [higgs.gateway.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/gateway/higgs.gateway.ts) — JWT verification on connect, auto-join user room, ping handler
- [gateway.module.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/gateway/gateway.module.ts) — imports `AuthModule` + `ConfigModule`

**Frontend contract:** Connect with `{ auth: { token: "Bearer <access_token>" } }` in socket.io options. Invalid tokens are immediately disconnected with `higgs:error` event.

---

## 7. Bootstrap Initialization — `main.ts`

**File modified:** [main.ts](file:///d:/IMPORTANT_FILES/PROJECT_FILES/HIGGS/apps/api/src/main.ts)

On every startup:
1. `initGraphConstraints()` — creates Neo4j constraints and indexes (idempotent)
2. `seedBenchmarks()` — upserts all 5 role benchmarks (idempotent, safe to re-run)

---

## File Tree of All New Files

```
apps/api/src/
├── experience/
│   ├── dto/
│   │   ├── create-experience.dto.ts  ← NEW
│   │   └── update-experience.dto.ts  ← NEW
│   ├── experience.controller.ts      ← NEW
│   ├── experience.module.ts          ← NEW
│   └── experience.service.ts         ← NEW
├── genome/
│   ├── genome.controller.ts          ← NEW
│   ├── genome.module.ts              ← NEW
│   └── genome.service.ts             ← NEW
├── benchmark/
│   ├── benchmark.controller.ts       ← NEW
│   ├── benchmark.module.ts           ← NEW
│   ├── benchmark.seed.ts             ← NEW
│   └── benchmark.service.ts          ← NEW
├── queue/
│   └── evidence.processor.ts         ← MODIFIED (graph wiring fix)
├── gateway/
│   ├── gateway.module.ts             ← MODIFIED (JWT imports)
│   └── higgs.gateway.ts              ← MODIFIED (JWT auth)
├── app.module.ts                     ← MODIFIED (3 new modules registered)
└── main.ts                           ← MODIFIED (constraints + seed init)

packages/graph/src/
├── constraints.ts                    ← NEW
└── index.ts                          ← MODIFIED (exports constraints)
```

---

## How to Test

```powershell
# 1. Start infrastructure
pnpm infra:up

# 2. Apply DB migrations
pnpm db:migrate

# 3. Start API
pnpm --filter=@higgs/api dev

# 4. Open Swagger — all 3 new module endpoints will be visible
# http://localhost:3001/api/docs
```

> [!TIP]
> Share the Swagger docs link with Najla — she can see the exact request/response shapes for all new endpoints directly in the browser.
