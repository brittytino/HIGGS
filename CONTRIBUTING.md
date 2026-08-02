# Contributing to HIGGS

Thank you for your interest in contributing to **HIGGS** (*Holistic Intelligence Genome Generation System*)! 

HIGGS is a polyglot monorepo combining a **Next.js 15 frontend**, a **NestJS API gateway**, a **Python FastAPI AI capability inference service**, and a **Neo4j / PostgreSQL graph data layer**.

Follow these guidelines to ensure smooth collaboration and quick pull request reviews.

---

## 🛠️ Repository Architecture Overview

```
higgs/
├── apps/
│   ├── web/          # Next.js 15 App Router (Tailwind CSS v4, D3.js Genome, Socket.io)
│   ├── api/          # NestJS Gateway (Prisma PostgreSQL, Neo4j Graph, BullMQ Queue)
│   └── ai-service/   # FastAPI CIM Inference Service (OCR, NER, Code Embeddings, PyTorch GNN)
├── packages/
│   ├── types/        # @higgs/types — Shared Zod schemas & TypeScript types
│   ├── database/     # @higgs/database — Prisma schema & PostgreSQL client
│   ├── graph/        # @higgs/graph — Neo4j driver & Cypher queries
│   ├── ui/           # @higgs/ui — Shared UI components
│   └── config/       # Shared ESLint, TSConfig, and Tailwind configs
└── infrastructure/
    └── docker-compose.yml  # Local PostgreSQL, Redis & Neo4j setup
```

---

## 🚀 Getting Started for Contributors

### 1. Prerequisites
- **Node.js**: `>= 20.x`
- **pnpm**: `>= 9.x` (`npx pnpm` supported)
- **Python**: `>= 3.11`
- **Docker & Docker Compose**

### 2. Fork and Clone
```bash
git clone https://github.com/your-username/HIGGS.git
cd HIGGS
```

### 3. Install Monorepo Dependencies
```bash
npx pnpm install
```
*Note: If prompted with build script approvals, run `npx pnpm approve-builds --all` followed by `npx pnpm install`.*

### 4. Setup Environment Variables
```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env
cp apps/ai-service/.env.example apps/ai-service/.env
```

### 5. Launch Local Infrastructure
```bash
npx pnpm infra:up
```

### 6. Synchronize Database & Run
```bash
npx pnpm db:push
npx pnpm db:generate
npx pnpm dev
```

---

## 🌿 Branching Strategy

We follow a Git-flow inspired workflow:
- `main`: Production-ready stable branch.
- `develop`: Primary integration branch. All feature branches must branch off `develop`.
- **Feature Branches**: `feature/<module-name>-<short-description>` (e.g. `feature/web-genome-view`, `feature/api-github-sync`).
- **Fix Branches**: `fix/<bug-description>` (e.g. `fix/gnn-tensor-shape`).

---

## 💻 Development Guidelines & Rules

### Frontend (`apps/web`)
- Use **Next.js App Router** with React Server Components by default. Use `"use client"` only for interactive state, animations, or WebSocket connections.
- Follow our **Black & White / Dark Modern aesthetic**: clean high-contrast glassmorphism, subtle micro-animations, no arbitrary inline colors.
- Use path aliases: `@/components`, `@/lib`, `@/hooks`.

### Backend API (`apps/api`)
- Modules should be cleanly decoupled following standard NestJS architecture (`module`, `controller`, `service`, `gateway`).
- Import shared packages using `@higgs/types`, `@higgs/database`, and `@higgs/graph`.
- Never execute blocking loops on main event threads.

### AI Service (`apps/ai-service`)
- All extraction models, GNN inference routines, and LLM narration scripts live under `apps/ai-service/services/`.
- Ensure Layer 3 (LLM narration) is strictly constrained to describe JSON graph payloads calculated in Layer 2—LLMs must **never** perform free-text capability scoring.

---

## 🧪 Verification & Pull Request Submission

Before submitting a Pull Request:
1. Ensure all TypeScript packages compile without error:
   ```bash
   npx pnpm typecheck
   ```
2. Run linter across all workspaces:
   ```bash
   npx pnpm lint
   ```
3. Ensure commit messages follow **Conventional Commits**:
   - `feat: add live simulation branching route`
   - `fix: resolve Neo4j capability propagation weight calculation`
   - `docs: update HIGGS user journey documentation`

Submit your PR targeting the `develop` branch with a clear description of the problem solved and test evidence.
