<div align="center" style="margin-bottom: 24px;">
  <div style="background-color: #09090b; border: 1px solid #27272a; border-radius: 12px; padding: 14px 28px; display: inline-block;">
    <img src="public/logo.png" alt="HIGGS Logo" width="140" style="display: block;" />
  </div>
  
  <h1 align="center" style="border-bottom: none; margin-top: 14px;">WEB FRONTEND HACKATHON CHECKLIST</h1>
  <p align="center"><em>Pre-Submission Quality & Polish Verification for <code>apps/web</code></em></p>

  <p align="center">
    <img src="https://img.shields.io/badge/Target-apps%2Fweb-8b5cf6?style=for-the-badge" alt="App Target" />
    <img src="https://img.shields.io/badge/Framework-Next.js_16-000000?style=for-the-badge&logo=next.js" alt="Framework Next.js" />
    <img src="https://img.shields.io/badge/Styling-Tailwind_v4-38bdf8?style=for-the-badge&logo=tailwindcss" alt="Styling Tailwind" />
  </p>
</div>

<div style="border: 2px solid #8b5cf6; border-radius: 8px; padding: 14px 18px; margin: 16px 0;">
  <strong style="color: #8b5cf6;">Priority Directive:</strong> Judges spend under 2 minutes reviewing the UI. Prioritize visual polish, zero-crash happy paths in <code>apps/web</code>, and pre-seeded demo data over unfinished features.
</div>

---

## Executive Scorecard

| Category                              | Completed / Total | Completion Bar                                    |      Priority      |
| :------------------------------------ | :---------------: | :------------------------------------------------ | :----------------: |
| **01. Design Tokens & Styling** |       0 / 5       | `[░░░░░░░░░░░░░░░░░░░░] 0%` | **CRITICAL** |
| **02. App Router & Layout**     |       0 / 5       | `[░░░░░░░░░░░░░░░░░░░░] 0%` |   **HIGH**   |
| **03. Interactive Motion & UI** |       0 / 5       | `[░░░░░░░░░░░░░░░░░░░░] 0%` |   **HIGH**   |
| **04. UX Resilience & Forms**   |       0 / 5       | `[░░░░░░░░░░░░░░░░░░░░] 0%` | **CRITICAL** |
| **05. Hackathon Pitch & Demo**  |       0 / 5       | `[░░░░░░░░░░░░░░░░░░░░] 0%` | **CRITICAL** |
| **06. Build & Code Health**     |       0 / 5       | `[░░░░░░░░░░░░░░░░░░░░] 0%` |   **HIGH**   |

---

## 01. Design Tokens & Styling (`apps/web/src`)

- [ ] **1.1 Color Tokens:** All components use Tailwind v4 design tokens with zero rogue inline hex codes.
- [ ] **1.2 Contrast Compliance:** Text-to-background contrast ratio meets WCAG AA standards (minimum 4.5:1).
- [ ] **1.3 Typography Scale:** Heading font sizes, line heights, and weights are uniform across all routes.
- [ ] **1.4 Theme Elevation:** Card background panels, borders, and modal overlays maintain consistent elevation layers.
- [ ] **1.5 Favicon & Title:** Browser tab renders `public/logo.png` favicon and custom app title in `layout.tsx`.

---

## 02. App Router & Layout Precision

- [ ] **2.1 Viewport Bounds:** Layout renders cleanly at 1360x768, 1440x900, 1920x1080, and caps width at 4K.
- [ ] **2.2 Mobile Navigation:** Header navigation collapses into a functional mobile menu on viewports under 768px.
- [ ] **2.3 Zero Overflow:** Page layout has zero horizontal scrollbars or clipping on screens down to 400px width.
- [ ] **2.4 Z-Index Hierarchy:** Modals, dropdowns, sticky headers, and toast alerts maintain clean Z-index order (`z-10` to `z-50`).
- [ ] **2.5 Form Control Alignment:** Inputs, select dropdowns, and buttons share matching heights and border radii.

---

## 03. Interactive Motion & Component UI

- [ ] **3.1 Hover & Focus Ring States:** All clickable controls provide immediate hover feedback and accessible focus rings.
- [ ] **3.2 Loading Skeletons:** Async data fetching displays animated skeleton frames instead of blank space.
- [ ] **3.3 Button Spinners:** Submit buttons show inline loading spinners and disable while processing requests.
- [ ] **3.4 Modal Transitions:** Dialogs and side drawers animate in smoothly with backdrop blur overlays (`backdrop-blur-sm`).
- [ ] **3.5 Graph Canvas Stability:** D3.js and Cytoscape visualization canvases render and resize without flickering.

---

## 04. UX Resilience & Form Validation

- [ ] **4.1 Designed Empty States:** Empty tables, zero-search views, and dashboards showcase clean graphics and primary CTA buttons.
- [ ] **4.2 Zod Field Validation:** `sign-in-form.tsx` and `sign-up-form.tsx` display real-time inline validation errors beneath inputs.
- [ ] **4.3 Toast Alerts:** Toast notifications confirm success, info, warning, and error events in a screen corner.
- [ ] **4.4 Fallback Avatars:** User profile images fall back gracefully to user initials or default vector icons on error.
- [ ] **4.5 App Error Boundaries:** Route error boundaries (`src/app/**/error.tsx`) prevent full page crashes.

---

## 05. Hackathon Pitch & Demo Execution

<div style="border: 2px solid #8b5cf6; border-radius: 8px; padding: 14px 18px; margin: 14px 0;">
  <strong style="color: #8b5cf6;">Demo Caution:</strong> Live presentation Wi-Fi latency can break a demo. Always prepare fast autofill and offline fallbacks.
</div>

- [ ] **5.1 Golden Path Test:** Primary user demo flow executed successfully 3 consecutive times without manual fixes.
- [ ] **5.2 Demo Data Autofill:** One-click "Autofill Sample Data" button added to complex forms for instant typing during pitch.
- [ ] **5.3 Offline Mock Mode:** Mock dataset or static JSON toggle ready in env config if backend API latency spikes.
- [ ] **5.4 Pre-Populated Landing View:** Initial dashboard view opens with realistic sample data pre-loaded.
- [ ] **5.5 One-Click State Reset:** Quick button or script available to clear state back to pristine demo baseline between judge rounds.

---

## 06. Build & Code Health (`@higgs/web`)

- [ ] **6.1 Console Error Sweep:** Browser DevTools console completely clear of red runtime errors and hydration warnings.
- [ ] **6.2 Layout Shift (CLS):** Images (`next/image`) specify explicit dimensions to eliminate layout reflows during load.
- [ ] **6.3 Next.js Production Build:** `pnpm --filter web build` completes successfully with zero TypeScript or ESLint errors.

---

## Quick Pre-Submission Sweep

```bash
# Typecheck, lint & build web app
pnpm --filter web typecheck && pnpm --filter web lint && pnpm --filter web build

# Check for console.log or TODO comments
git grep "console.log" -- "src"
git grep -i "TODO" -- "src"
```

---

## Verification Sign-Off

```
[ ] All 30 Tasks Passed: Ready for Hackathon Presentation
[ ] Live Hosted Link Verified in Incognito Browser
```
