# HIGGS — Complete Manual Verification & Verification Guide

This guide provides a step-by-step manual testing procedure to verify every single feature implemented in **Project HIGGS** (Backend Architecture, Neo4j Graph, GNN Pipeline, Corroboration Engine, Simulations, Benchmark Engine, and Dual-Mode Dashboards).

Use this document to systematically test the system, inspect raw database/graph states, and verify expected behavior.

---

## 🛠️ Step 0: Environment Setup & Services Boot

### 1. Start Infrastructure (Docker Containers)
Open a terminal in the project root (`HIGGS`) and run:
```powershell
pnpm infra:up
```
> **Expected Result:** Postgres (port 5432), Neo4j (ports 7474 / 7687), and Redis (port 6379) start cleanly.

### 2. Apply Database Migrations & Seed
Run Prisma migrations to ensure Postgres schema is up to date:
```powershell
pnpm db:migrate
```

### 3. Start the API Gateway Service
```powershell
pnpm --filter=@higgs/api dev
```
> **Expected Output:**
> ```text
> 📚 API Docs: http://localhost:3001/api/docs
> ✅ Neo4j constraints and indexes initialized
> 🌱 Industry benchmarks seeded successfully (5 roles)
> 🚀 HIGGS API running on http://localhost:3001/api/v1
> ```

---

## 🧪 Section 1: Authentication & User Profile Management

### Test 1.1: Register / Login User
1. Open Swagger UI at [http://localhost:3001/api/docs](http://localhost:3001/api/docs).
2. Expand **`POST /api/v1/auth/register`** (or `login`).
3. Execute with payload:
   ```json
   {
     "email": "test.engineer@higgs.ai",
     "password": "Password123!",
     "name": "Alex Mercer",
     "mode": "COMPANY"
   }
   ```
4. Copy the returned `accessToken`.
5. Click the **Authorize** button at the top right of Swagger UI and paste `Bearer <your_access_token>`.

### Test 1.2: Mode Switching (§4 Dual-Mode Operation)
1. Execute **`PATCH /api/v1/user/mode`** with payload:
   ```json
   { "mode": "STUDENT" }
   ```
2. **Expected Behavior:** Response reflects `"mode": "STUDENT"`.
3. Check Neo4j Browser ([http://localhost:7474](http://localhost:7474)) with Cypher:
   ```cypher
   MATCH (p:Person {userId: "<your_user_id>"}) RETURN p
   ```
   > **Expected Graph State:** Node `:Person` has property `mode: "STUDENT"`.

### Test 1.3: View Audit Trail (§9 Transparency)
1. Execute **`GET /api/v1/user/audit-log`**.
2. **Expected Behavior:** Returns an array of events containing `MODE_SWITCHED` with timestamp and metadata.

---

## 🧪 Section 2: Experience Module & Interactive Ontology Suggestions (§2.5)

### Test 2.1: Real-time Skill Suggestions (Human-in-the-Loop)
1. Execute **`GET /api/v1/experience/ontology-suggestions?role=Software%20Engineer&description=Built%20distributed%20microservices%20with%20CI%2FCD%20pipelines`**.
2. **Expected Response:**
   ```json
   {
     "role": "Software Engineer",
     "suggestions": [
       {
         "skillName": "Software Design",
         "ontologyRef": "skill:engineering:software_design",
         "category": "Technical_Depth",
         "suggestedConfidence": 0.55,
         "rationale": "Common for software engineering roles"
       },
       {
         "skillName": "CI/CD Pipelines",
         "ontologyRef": "skill:devops:cicd",
         "category": "Execution_Capability",
         "suggestedConfidence": 0.55,
         "rationale": "Deployment/pipeline work mentioned"
       }
     ]
   }
   ```

### Test 2.2: Add Experience Entry
1. Execute **`POST /api/v1/experience`** with payload:
   ```json
   {
     "roleTitle": "Senior Backend Engineer",
     "company": "Acme Tech",
     "startDate": "2023-01-01T00:00:00Z",
     "isCurrent": true,
     "description": "Architected event-driven microservices using Node.js and Redis",
     "skills": ["Software Design", "CI/CD Pipelines"]
   }
   ```
2. **Expected Behavior:** Returns status 201 with `id` and queues an ingestion job in BullMQ.
3. Check Neo4j for Evidence Node creation:
   ```cypher
   MATCH (p:Person)-[:HAS_EVIDENCE]->(e:EvidenceNode {sourceType: "EXPERIENCE"})
   MATCH (e)-[d:DEMONSTRATES]->(s:SkillNode)
   RETURN e, d.confidence, s.skillName
   ```
   > **Expected Result:** `d.confidence` should be `0.5` (self-reported experience baseline confidence).

---

## 🧪 Section 3: GitHub OAuth, Cadence & Live Streaming (§2.2, §6)

### Test 3.1: Trigger GitHub Sync & Progress Events
1. Execute **`POST /api/v1/github/sync`** (Requires mock or valid GitHub connected user).
2. Connect WebSocket client (or use Postman WebSocket / Socket.io tester) to `ws://localhost:3001/ws` with auth header/token `{ auth: { token: "Bearer <JWT>" } }`.
3. **Expected WebSocket Events:**
   ```json
   {
     "type": "GITHUB_SYNC_PROGRESS",
     "repoName": "higgs-backend",
     "progress": 25,
     "message": "Analysing higgs-backend..."
   }
   ```
4. **Expected Neo4j Graph Output after Ingestion:**
   ```cypher
   MATCH (e:EvidenceNode {sourceType: "GITHUB"})-[d:DEMONSTRATES]->(s:SkillNode)
   RETURN s.skillName, s.category, d.confidence
   ```
   > Skills like `"Version Control"`, `"Consistent Execution"`, and `"Learning & Adaptability"` created with confidence based on commit cadence (refactor ratio, streaks, message length).

---

## 🧪 Section 4: Certificate Ingestion & 0.7x Confidence Scaling (§2.4, §9)

### Test 4.1: Upload Certificate Evidence
1. Execute **`POST /api/v1/evidence`** with payload:
   ```json
   {
     "sourceType": "CERTIFICATION",
     "cloudinaryUrl": "https://res.cloudinary.com/demo/image/upload/sample.pdf",
     "metadata": {
       "certName": "AWS Certified Solutions Architect Associate",
       "verified": false
     }
   }
   ```
2. **Expected Processing Logic:**
   - Matches `AWS Certified Solutions Architect` pattern in `cert-ontology.ts`.
   - `verified = false` triggers **0.7x confidence scaling penalty** (unverifiable certificate).
3. Verify in Neo4j Browser:
   ```cypher
   MATCH (e:EvidenceNode {sourceType: "CERTIFICATION"})-[d:DEMONSTRATES]->(s:SkillNode)
   RETURN s.skillName, d.confidence, e.baseConfidence
   ```
   > **Expected Result:** Base confidence is `0.595` (`0.85 * 0.7`), proving unverifiable certificates are accepted at lower confidence rather than rejected outright.

---

## 🧪 Section 5: Cross-Evidence Corroboration Engine (§3, §10)

### Test 5.1: Multi-Source Skill Corroboration & Bayesian Boosting
1. Ensure user has at least two evidence sources that share a skill (e.g. GitHub repo demonstrating `"Version Control"` AND Experience entry with `"Version Control"`).
2. Wait for Evidence Processor to run (or trigger ingestion job).
3. Run Cypher query to check `CORROBORATES` edges:
   ```cypher
   MATCH (e1:EvidenceNode)-[c:CORROBORATES]->(e2:EvidenceNode)
   RETURN e1.sourceType, e2.sourceType, c.consistencyScore
   ```
   > **Expected Result:** A `:CORROBORATES` edge exists between the two nodes with a Jaccard `consistencyScore > 0.1`.
4. Run Cypher query to check Bayesian confidence boost on the shared skill:
   ```cypher
   MATCH (s:SkillNode {ontologyRef: "skill:technical:git"})
   RETURN s.skillName, s.corroboratedConfidence, s.corroborationCount
   ```
   > **Expected Result:** `corroboratedConfidence` is higher than individual confidence values (e.g. `1 - (1 - 0.9) * (1 - 0.5) = 0.95`).

---

## 🧪 Section 6: Genome Capability & Time-Travel Scrubber (§6)

### Test 6.1: Fetch Current Genome
1. Execute **`GET /api/v1/genome`**.
2. **Expected Response:**
   - `competencies`: Array of 8 GNN-computed competency scores (0–100) with confidence intervals.
   - `overallConfidence`: Aggregated confidence metric.
   - `graph`: Subgraph with nodes (`evidence`, `skills`, `competencies`) ready for D3.js visualization.

### Test 6.2: Evidence Timeline Time-Travel
1. Execute **`GET /api/v1/genome/timeline`** to get chronological event IDs.
2. Execute **`GET /api/v1/genome/snapshot?asOf=2025-01-01T00:00:00Z`**.
3. **Expected Behavior:** Returns only evidence nodes and competency scores that existed prior to Jan 1, 2025 ("what did my capability graph look like 6 months ago?").

---

## 🧪 Section 7: Benchmark Engine & Gap Analysis (§5)

### Test 7.1: List Role Benchmarks
1. Execute **`GET /api/v1/benchmark/roles`**.
2. **Expected Response:** List of 5 pre-seeded role benchmarks (`SOFTWARE_ENGINEER`, `DATA_SCIENTIST`, `PRODUCT_MANAGER`, `UX_DESIGNER`, `DEVOPS_ENGINEER`).

### Test 7.2: Compare Genome to Role Benchmark
1. Execute **`GET /api/v1/benchmark/compare/SOFTWARE_ENGINEER`**.
2. **Expected Response:**
   ```json
   {
     "userId": "clx...",
     "role": "Software Engineer",
     "roleCategory": "SOFTWARE_ENGINEER",
     "overallFitScore": 74,
     "gaps": [
       {
         "competencyName": "Systems_Thinking",
         "currentScore": 40,
         "targetScore": 72,
         "gapScore": -32,
         "weight": 0.2
       }
     ],
     "narrative": "Your technical depth is strong..."
   }
   ```
3. **Verification Checklist:**
   - `gaps` array is sorted worst-gap first (negative gap score at top).
   - `overallFitScore` calculated using formula: $\sum (weight \times \text{clamp}(current / target, 0, 1)) \times 100$.

### Test 7.3: Dynamic Benchmark Recalculation
1. Execute **`POST /api/v1/benchmark/recalculate/SOFTWARE_ENGINEER`**.
2. **Expected Behavior:** Aggregates top user scores, recomputes 85th percentile targets, and bumps benchmark `version` from 1 to 2.

---

## 🧪 Section 8: Dual-Mode Organization Dashboards (§4)

### Test 8.1: Workforce Capability Heatmap (Company Mode — §4.1)
1. Ensure authenticated user has `mode: "COMPANY"` and is linked to an `orgId`.
2. Execute **`GET /api/v1/org/heatmap`**.
3. **Expected Response:**
   - `members`: List of employees in the org.
   - `competencies`: The 8 core HIGGS competencies.
   - `heatmap`: 2D Matrix (`number[][]`) of GNN scores per member per competency.
   - `aggregates`: Summary per competency (`avg`, `min`, `max`, `gap`).

### Test 8.2: Cohort Dynamic Dashboard (Institution Mode — §4.2)
1. Switch mode to `INSTITUTION_ADMIN` or test with an admin user.
2. Execute **`GET /api/v1/org/cohort`**.
3. **Expected Response:**
   - `studentCount`: Total student count in cohort.
   - `competencyTrends`: Aggregates per competency with boolean `weak: true` flag if average < 50.
   - `topStudents`: Top performing students ordered by genome score.

---

## 🧪 Section 9: Live Simulation Experience Engine (§6)

### Test 9.1: List & Start Simulation
1. Execute **`GET /api/v1/simulation/scenarios`**.
2. Select `scenario_prod_incident` and execute **`POST /api/v1/simulation/start`** with payload:
   ```json
   { "scenarioId": "scenario_prod_incident" }
   ```
3. **Expected Response:** Returns `sessionId` and first step `s1` with choices stripped of internal outcome data.

### Test 9.2: Step Through Simulation & Verify Graph Persistence
1. Execute **`POST /api/v1/simulation/choice`** with payload:
   ```json
   {
     "sessionId": "<your_session_id>",
     "choiceId": "s1_c1"
   }
   ```
2. Repeat for step `s2_c1` (final step).
3. **Expected Response on Final Choice:**
   - `completed`: `true`
   - `feedbackText`: Clear summary of incident outcome.
   - `sessionSummary`: Returns extracted skills (`Incident Management`, `Crisis Communication`).
4. Check Neo4j Browser:
   ```cypher
   MATCH (e:EvidenceNode {sourceType: "EXPERIENCE"})-[d:DEMONSTRATES]->(s:SkillNode)
   WHERE e.metadata CONTAINS "BRANCHING_SCENARIO"
   RETURN e, s.skillName, d.confidence
   ```
   > **Expected Result:** Simulation session automatically persisted as graph evidence, boosting user's Communication & Problem Solving competency scores!

---

## 📊 Summary Verification Checklist Matrix

| # | Feature Area | Check Method | Success Criteria |
|---|---|---|---|
| 1 | Neo4j Constraints | Application Boot Logs | `✅ Neo4j constraints and indexes initialized` |
| 2 | Benchmark Seeding | Boot / `GET /benchmark/roles` | 5 role benchmarks present |
| 3 | Real-Time Suggestions | `GET /experience/ontology-suggestions` | Ranked skills with rationale |
| 4 | Cert 0.7x Penalty | `POST /evidence` → Cypher | Base confidence scaled by 0.7x |
| 5 | Cross-Corroboration | Neo4j Cypher Query | `:CORROBORATES` edges + boosted skill confidence |
| 6 | Evidence Scrubber | `GET /genome/snapshot?asOf=...` | Historical graph snapshot returned |
| 7 | Workforce Heatmap | `GET /org/heatmap` | 2D matrix of scores + aggregate gaps |
| 8 | Simulation Engine | `POST /simulation/choice` | Scenario steps completion + Neo4j evidence node |
| 9 | Audit Log | `GET /user/audit-log` | Historical user action trail |
