# HIGGS — Project.md Requirements Gap Analysis

## Overview

The Project.md has 10 sections. The table below maps each requirement to its current state in the codebase.

| # | Section | Requirement | Status |
|---|---|---|---|
| 1 | §2.1 | Cloudinary signed upload, webhook handler, async queue | ✅ Done |
| 2 | §2.2 | GitHub OAuth, encrypted token, repo list, sync trigger | ✅ Done |
| 3 | §2.2 | Commit cadence/pattern → Execution + Adaptability nodes | ❌ Missing |
| 4 | §2.2 | Token revocation endpoint (POST /github/revoke) | ❌ Missing — only DELETE /disconnect exists, no graph-preserving revoke flow |
| 5 | §2.3 | Project document parser integration | ✅ Handled via CLOUDINARY_FILE / PROJECT_DOC source type |
| 6 | §2.4 | Certificate OCR pipeline → issuer/credential field extraction | ⚠️ Partial — source type exists, but no dedicated cert-to-ontology mapper |
| 7 | §2.4 | Cert node → specific competency ontology mapping | ❌ Missing — no cert-ontology mapping table |
| 8 | §2.5 | Experience → interactive ontology mapper (AI suggestion) | ⚠️ Partial — skills array accepted, but no real-time ontology suggestion endpoint |
| 9 | §3 | CORROBORATES edges in Neo4j (Cross-Evidence Consistency Engine) | ❌ Missing — `addCorroborationEdge` exists in graph package but is never called |
| 10 | §4.1 | Company mode: Workforce Capability Heatmap | ❌ Missing — no org-level aggregation endpoint |
| 11 | §4.2 | Institution mode: Cohort-level dynamic dashboard | ❌ Missing — no cohort aggregation endpoint |
| 12 | §5 | Benchmark versioning + recalculation (dynamic, not static) | ⚠️ Partial — version field exists, but no recalculation/update endpoint |
| 13 | §6 | Evidence Timeline (time-travel: genome as of a past date) | ❌ Missing — no temporal query endpoint |
| 14 | §6 | Live Simulation Experience (branching, real-time graph evidence) | ❌ Missing — no simulation module |
| 15 | §6 | GitHub Sync View (streamed live commits via WebSocket) | ⚠️ Partial — WebSocket exists, no per-repo streaming in sync |
| 16 | §7 | Closed-loop: new evidence auto-triggers full pipeline | ✅ Done (BullMQ processor) |
| 17 | §9 | Evidence provenance permanence (disconnect preserves graph) | ✅ Done |
| 18 | §9 | Cert verification: unverifiable = lower confidence, not reject | ⚠️ Partial — logic missing from processor |
| 19 | §9 | Audit log endpoints (view your own audit trail) | ❌ Missing — logs are written but no GET endpoint |
| 20 | §10 | Ontology mapper: experience role → skill/competency suggestions | ❌ Missing — no dedicated endpoint |

---

## Items to Implement

### 1. Cross-Evidence Corroboration Engine
`addCorroborationEdge()` in `@higgs/graph` is never called. After each GNN recompute, the processor should compare overlapping skills across evidence nodes and write `CORROBORATES` edges with consistency scores.

### 2. GitHub Commit Cadence → Graph Nodes
The `github.service.ts` `triggerSync` sends repos to the queue but doesn't pull commit history. Need to: fetch commits, compute cadence metrics (commit frequency, refactor patterns), and pass them as features for Execution_Capability + Learning_Adaptability competency nodes.

### 3. Certificate Ontology Mapping
A `certOntologyMap` that maps known certification names (e.g. "AWS Solutions Architect") to specific HIGGS competency nodes with base-confidence weights. This runs inside the evidence processor when `sourceType === CERTIFICATION`.

### 4. Ontology Suggestion Endpoint
`GET /api/v1/experience/ontology-suggestions?role=...&description=...` — returns suggested skill/competency nodes based on a role title + description string. Used by the frontend's interactive timeline builder.

### 5. Workforce Capability Heatmap (Company Mode)
`GET /api/v1/org/heatmap` — aggregates all `CompetencyNode` scores for users in the requester's org, returns competency × average-score matrix for the heatmap visualization.

### 6. Cohort Dashboard (Institution Mode)
`GET /api/v1/org/cohort` — for institution admins: lists all student genomes in their org with aggregate competency trends.

### 7. Evidence Timeline (Graph Time-Travel)
`GET /api/v1/genome/timeline?asOf=2025-06-01` — queries Neo4j for evidence nodes captured before a given timestamp and computes what the genome looked like at that point.

### 8. Live Simulation Module
New module `simulation/` — a simple branching scenario engine where the user's choices are recorded as `EvidenceNode` entries in Neo4j with `sourceType: SIMULATION`, feeding into Communication and Problem_Solving competencies.

### 9. Benchmark Recalculation Endpoint
`POST /api/v1/benchmark/recalculate` (admin/internal) — recomputes benchmark weighted targets from aggregate competency scores across all users with `COMPLETED` evidence for a given role category.

### 10. Audit Log Endpoint
`GET /api/v1/user/audit-log` — returns the authenticated user's audit log entries (GITHUB_CONNECTED, MODE_SWITCHED, etc.) for transparency and trust.

### 11. GitHub Live Sync Streaming
Enhance `github.service.ts` `triggerSync` to emit per-repo progress WebSocket events (`GITHUB_SYNC_PROGRESS`) as each repository is enqueued.

---

## Open Questions

> [!IMPORTANT]
> **Simulation module scope** — A full branching simulation engine is complex. For the hackathon, should I implement a simplified version (3–5 predefined scenarios with 2–3 choices each, stored as JSON) rather than a dynamic scenario engine?

> [!NOTE]
> **Benchmark recalculation** — The spec says benchmarks should be dynamically recomputed from real user data. For the hackathon, the seed data is good enough for demos. The recalculation endpoint can be a stub that triggers a BullMQ job.

Approve to proceed with all 11 items, or let me know which to prioritize/skip.
