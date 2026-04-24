# Apostrophe Token Meter — Recent State Snapshot

*Last updated: 2026-04-24. This file tracks the most recent additions and current work-in-progress.*

---

## Most Recent Additions (as of 2026-04-24)

Based on codebase exploration, the project appears to be in early/mid build. The most recently completed work includes:

- **Design lab (`/design`)** — Figma-like pan/zoom canvas (`design-canvas.tsx`, 800 lines) with 4 artboards (2 landing variants, 2 dashboard variants), live theme tweaks (accent color: navy/yellow, dark/light mode), drag-to-reorder, focus overlay, state persistence via Omelette bridge
- **Marketing landing page** (`src/components/marketing/home-landing.tsx`, 950+ lines) — complete hero, pain cards, mock dashboard preview with inline SVG area charts, sticky nav
- **Standalone static preview** (`Apostrophe Meter.html`) — Babel in-browser version of the design system, no server required
- **Design system CSS** (`colors_and_type.css`) — color primitives, semantic tokens, typography scale (Overpass/Manrope), spacing, radii, shadows, motion tokens

---

## Current Gaps (Next Up)

The most impactful things to build next, in priority order:

1. **API key management UI** — Keys only exist via seed. Project page has a placeholder. Build: list keys, generate new key, revoke key. Requires new API routes + project settings page.

2. **Org + project creation UI** — New registrants can't create anything. Build: POST `/api/v1/organizations` and POST `/api/v1/projects`, plus onboarding flow after registration.

3. **Dashboard charts** — Real dashboard is plain text. Marketing landing has SVG area charts as reference. Build: cost-over-time line chart on project and org views.

4. **Date range picker** — Summary APIs already accept `from`/`to`. Just needs a UI control wired to the existing query params.

5. **Budget alerts** — Schema gap + logic gap. Needs: `BudgetAlert` model in Prisma, evaluation logic on ingest, notification delivery.

---

## Active Files to Know

| File | What it is |
|---|---|
| [src/components/marketing/home-landing.tsx](src/components/marketing/home-landing.tsx) | Marketing landing — most recently polished UI |
| [src/components/design-lab/design-canvas.tsx](src/components/design-lab/design-canvas.tsx) | Design canvas — most recently built complex component |
| [design-lab/DashboardA.jsx](design-lab/DashboardA.jsx) | Dashboard design variant A — currently open in IDE |
| [src/app/dashboard/project/[projectId]/page.tsx](src/app/dashboard/project/[projectId]/page.tsx) | Project dashboard page — missing charts |
| [src/app/dashboard/organization/[slug]/page.tsx](src/app/dashboard/organization/[slug]/page.tsx) | Org dashboard page — missing charts |
| [prisma/schema.prisma](prisma/schema.prisma) | DB schema — needs `BudgetAlert` model when alerts are built |
