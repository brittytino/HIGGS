<div align="center" style="margin-bottom: 24px;">
  <div style="background-color: #09090b; border: 1px solid #27272a; border-radius: 12px; padding: 14px 28px; display: inline-block;">
    <img src="public/logo.png" alt="HIGGS Logo" width="140" style="display: block;" />
  </div>
  
  <h1 align="center" style="border-bottom: none; margin-top: 14px;">HIGGS WEB CLIENT</h1>
  <p align="center"><em>Frontend Web Application for Holistic Intelligence Genome Generation System</em></p>

  <p align="center">
    <img src="https://img.shields.io/badge/App_Target-apps%2Fweb-8b5cf6?style=for-the-badge" alt="App Target" />
    <img src="https://img.shields.io/badge/Framework-Next.js_16-000000?style=for-the-badge&logo=next.js" alt="Framework Next.js" />
    <img src="https://img.shields.io/badge/Styling-Tailwind_v4-38bdf8?style=for-the-badge&logo=tailwindcss" alt="Styling Tailwind" />
  </p>
</div>

<div style="border: 2px solid #8b5cf6; border-radius: 8px; padding: 14px 18px; margin: 16px 0;">
  <strong style="color: #8b5cf6;">Overview:</strong> <code>apps/web</code> is the primary user-facing web interface for HIGGS. It delivers an interactive capability intelligence platform, rendering professional skill genomes via graph visualizations, automated evidence ingestion, and AI-driven growth analytics.
</div>

---

## Technical Stack

| Component | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | Next.js 16 (App Router) | Server-side rendering, layout streaming, and file-based routing |
| **UI Library** | React 19 & Tailwind CSS v4 | High-performance component rendering and modern design tokens |
| **Visualizations** | Cytoscape.js & D3.js | Interactive node-link graph rendering for professional genomes |
| **Authentication** | NextAuth.js v5 | Secure user authentication and session management |
| **Forms & Validation** | React Hook Form & Zod | Type-safe form handling and client/server schema validation |
| **Realtime Updates** | Socket.io Client | Live graph updates and real-time processing notifications |
| **Iconography** | Lucide React | Clean vector icons across all UI components |

---

## Application Structure & Pages

### 1. Landing Page (`/`)
- **Route:** `src/app/page.tsx`
- **Description:** Public landing page introducing the HIGGS platform, key capability features, technology overview, and quick action links to sign in or access the dashboard.

---

### 2. Authentication Pages (`/(auth)`)

- **Sign In (`/sign-in`)**
  - **Route:** `src/app/(auth)/sign-in/page.tsx`
  - **Description:** User login interface supporting credential-based authentication with real-time Zod validation and error handling.

- **Sign Up (`/sign-up`)**
  - **Route:** `src/app/(auth)/sign-up/page.tsx`
  - **Description:** Registration page for new users to create accounts and start building their professional skill genome.

---

### 3. Platform & Dashboard Pages (`/(dashboard)`)

- **Main Dashboard (`/dashboard`)**
  - **Route:** `src/app/(dashboard)/dashboard/page.tsx`
  - **Description:** Central command hub displaying high-level system metrics, recent activity feeds, genome completion status, and quick action shortcuts.

- **Genome Visualizer (`/genome`)**
  - **Route:** `src/app/(dashboard)/genome/page.tsx`
  - **Description:** Interactive graph visualization workspace powered by Cytoscape.js and D3.js. Users can explore skill nodes, capability connections, and node strength scores.

- **Evidence Hub (`/evidence`)**
  - **Route:** `src/app/(dashboard)/evidence/page.tsx`
  - **Description:** Ingestion interface for uploading and managing professional evidence (documents, code repositories, certifications) that back skill genome nodes.

- **Skill Benchmark (`/benchmark`)**
  - **Route:** `src/app/(dashboard)/benchmark/page.tsx`
  - **Description:** Comparison suite that benchmarks a user's capability metrics against industry frameworks and peer talent standards.

- **AI Recommendations (`/recommendations`)**
  - **Route:** `src/app/(dashboard)/recommendations/page.tsx`
  - **Description:** AI-generated skill gap analyses providing personalized learning pathways and actionable career growth suggestions.

- **Genome Reports (`/reports`)**
  - **Route:** `src/app/(dashboard)/reports/page.tsx`
  - **Description:** Exportable report generator for creating shareable summaries of verified capability genomes and evidence trails.

- **User Profile (`/profile`)**
  - **Route:** `src/app/(dashboard)/profile/page.tsx`
  - **Description:** Personal profile management page for managing account details, linked services, and public profile settings.

- **System Settings (`/settings`)**
  - **Route:** `src/app/(dashboard)/settings/page.tsx`
  - **Description:** Configuration page for platform preferences, security controls, API key management, and theme settings.

---

## Development Commands

```bash
# Start local development server (port 3000)
pnpm --filter web dev

# Typecheck TypeScript files
pnpm --filter web typecheck

# Run linter checks
pnpm --filter web lint

# Build production bundle
pnpm --filter web build
```
