# HIGGS — Holistic Intelligence Genome Generation System

> **Holistic Intelligence Genome Generation System — A multimodal AI architecture for constructing dynamic Professional Genomes from heterogeneous professional evidence.**

A proprietary AI Capability Intelligence Platform built on a knowledge-graph-grounded, GNN-scored, ontology-constrained system.

## Architecture

```
higgs/
├── apps/
│   ├── web/          # Next.js 15 (App Router, Tailwind CSS v4, D3.js Genome)
│   ├── api/          # NestJS (Auth, BullMQ Queue, WebSockets, Prisma)
│   └── ai-service/   # FastAPI (OCR, NER, Code Embeddings, PyTorch GNN)
├── packages/
│   ├── types/        # Shared Zod schemas + TypeScript types
│   ├── database/     # Prisma schema + PostgreSQL client
│   ├── graph/        # Neo4j driver + Cypher queries
│   ├── ui/           # Shared shadcn/ui component library
│   └── config/       # Shared ESLint, TSConfig, Tailwind config
├── infrastructure/
│   └── docker-compose.yml  # PostgreSQL + Redis + Neo4j
└── .github/workflows/      # CI/CD
```

## Getting Started

### Prerequisites
- Node.js >= 20
- pnpm >= 9 (If you do not have pnpm installed globally, the commands below use `npx pnpm` to automatically download and run it)
- Docker & Docker Compose
- Python >= 3.11

### 1. Install Dependencies
Run the following command to install dependencies across all monorepo workspaces:
```bash
npx pnpm install
```
*(Note: If you encounter an `ERR_PNPM_IGNORED_BUILDS` error, run `npx pnpm approve-builds --all` followed by `npx pnpm install` again to allow required postinstall scripts like Prisma and NestJS to build.)*

### 2. Set Up Environment Variables
Duplicate the example environment files for each service:
```bash
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env
cp apps/ai-service/.env.example apps/ai-service/.env
```
Update these files with your specific local credentials if necessary (e.g., PostgreSQL credentials, Cloudinary API keys).

### 3. Start Infrastructure
Spin up the backing services (PostgreSQL, Redis, Neo4j) via Docker Compose:
```bash
npx pnpm infra:up
```
Wait a moment for the databases to initialize.

### 4. Initialize Database
Push the Prisma schema to the PostgreSQL database and generate the Prisma client:
```bash
npx pnpm db:push
npx pnpm db:generate
```

### 5. Run the Project
Start the Turborepo development server. This command boots up the Next.js frontend, NestJS API, and FastAPI AI service concurrently:
```bash
npx pnpm dev
```
- Web Application: http://localhost:3000
- NestJS API: http://localhost:3001
- FastAPI Docs: http://localhost:8000/docs
- Neo4j Browser: http://localhost:7474

---

## 🤝 Contributing Guide

We welcome contributions from the community! Because HIGGS is a complex polyglot monorepo, please follow these guidelines:

### Branching Strategy
- `main`: The stable production branch.
- `develop`: The active development branch.
- Feature branches should be created from `develop` and named according to the feature: `feature/your-feature-name`.

### How to Contribute
1. **Fork & Clone**: Fork the repository and clone your fork locally.
2. **Setup Environment**: Follow the "Getting Started" guide above to ensure your local environment is running correctly.
3. **Make Changes**: 
   - **Frontend**: Navigate to `apps/web`. We use Tailwind CSS v4 and shadcn/ui. Ensure your UI matches the glassmorphism design system.
   - **Backend**: Navigate to `apps/api`. We use NestJS and Prisma.
   - **AI Service**: Navigate to `apps/ai-service`. Ensure your Python environment is active and you have installed `requirements.txt`.
4. **Lint & Test**: Before committing, run `npx pnpm lint` and `npx pnpm typecheck` to ensure no regressions.
5. **Commit**: We follow Conventional Commits (e.g., `feat: add new genome node`, `fix: resolve graph sync issue`).
6. **Pull Request**: Open a PR against the `develop` branch. Provide a detailed description of your changes and any relevant screenshots.

### Graph Modifications
If you modify the Neo4j schema or node relationships, please update the Knowledge Graph architecture docs in `Project.md` to keep our team in sync.

## License
**PROPRIETARY & CONFIDENTIAL** — All rights reserved. Not open source. See [LICENSE](file:///mnt/Data/Work's/Grad360%20/HIGGS/LICENSE) for details.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, Tailwind CSS, shadcn/ui, D3.js, Cytoscape.js |
| API Gateway | NestJS, Socket.io, BullMQ |
| AI/ML Service | FastAPI, PyTorch Geometric, Tesseract, Neo4j |
| Database | PostgreSQL (Prisma), Neo4j AuraDB, Redis |
| File Storage | Cloudinary |
| Auth | Auth.js v5 (NextAuth) |
| Infrastructure | Docker, Turborepo, pnpm |
