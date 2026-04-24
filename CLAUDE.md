# Apostrophe Token Meter — Project Documentation

## Overview

**Apostrophe Token Meter** is an AI cost observability SaaS built by Apostrophe Software. It sits as a metering layer between a team's services and LLM providers (Claude, GPT-4, Gemini). Teams instrument their apps with an API key, POST usage events to the ingest endpoint, and view costs rolled up by project and organization in a dashboard.

**Core value prop:** snapshot pricing at ingest time → compute USD cost per event → roll up into dashboards → link usage to "deliverables" (final outputs) to measure USD-per-1k-output-characters efficiency.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, Turbopack) |
| Language | TypeScript 5.7 |
| Database | PostgreSQL 16 (Docker) + Prisma 6 ORM |
| Auth | NextAuth v5 beta (credentials, JWT, Prisma adapter) |
| Styling | Tailwind CSS 3 + `colors_and_type.css` design system |
| Validation | Zod 3 |
| Passwords | bcryptjs |
| Fonts | Overpass (display), Manrope (body/UI) — Google Fonts CDN |
| React | v19 |

---

## Database Schema (10 Models)

- **User, Account, Session, VerificationToken** — NextAuth standard tables
- **Organization** — top-level tenant, has a slug
- **OrganizationMember** — user-org join with `OWNER | MEMBER` role
- **Project** — belongs to org, has slug; owns API keys, usage events, deliverables
- **ProjectApiKey** — SHA-256 hashed key, has prefix, optional `revokedAt`
- **PricingModel** — provider + model pricing with effective date ranges (historical pricing support)
- **UsageEvent** — core metering record: tokens in/out, cost USD, runId, source, metadata; deduplication on `(projectId, source, externalRequestId)`
- **Deliverable** — output artifact: stored text, char count, SHA-256 hash
- **DeliverableUsageLink** — many-to-many join between deliverables and usage events

---

## Directory Structure

```
/
├── .env / .env.example           — DATABASE_URL, AUTH_SECRET, NEXTAUTH_URL, DEMO_USER_*
├── docker-compose.yml            — Postgres 16
├── colors_and_type.css           — full design system (color primitives, semantic tokens, typography, spacing, radii, shadows, motion)
├── design-canvas.jsx             — standalone Babel-in-browser design canvas
├── Apostrophe Meter.html         — standalone static design preview (no server needed)
├── prisma/
│   ├── schema.prisma             — full DB schema
│   └── seed.ts                   — demo user, org, project, API key, 5 pricing entries
├── design-lab/                   — raw JSX for the static HTML design system
│   ├── Shared.jsx                — EMPTY placeholder
│   ├── LandingA.jsx
│   ├── LandingB.jsx
│   ├── DashboardA.jsx
│   └── DashboardB.jsx
└── src/
    ├── auth.ts                   — NextAuth config
    ├── types/                    — Session extension, Omelette bridge types
    ├── lib/
    │   ├── prisma.ts             — singleton PrismaClient
    │   ├── json.ts               — Decimal helpers
    │   ├── pricing.ts            — resolvePricing() + computeCostUsd()
    │   ├── ingest-auth.ts        — SHA-256 bearer token auth
    │   ├── project-access.ts     — userCanAccessProject/Organization
    │   └── deliverable-metrics.ts — refreshDeliverableOutputFields(), getDeliverableMetrics()
    ├── components/
    │   ├── sign-out-button.tsx
    │   ├── marketing/
    │   │   └── home-landing.tsx  — full marketing landing page (950+ lines, inline SVG charts)
    │   └── design-lab/
    │       ├── design-canvas.tsx — Figma-like pan/zoom canvas (800 lines)
    │       ├── LandingA.tsx      — design variant: editorial landing
    │       ├── LandingB.tsx      — design variant: split-hero landing
    │       ├── DashboardA.tsx    — design variant: single-project dashboard
    │       └── DashboardB.tsx    — design variant: org-overview dashboard
    └── app/
        ├── layout.tsx / providers.tsx / globals.css
        ├── page.tsx              — home → HomeLanding
        ├── login/                — credentials sign-in form
        ├── register/             — registration form → POST /api/register
        ├── design/               — /design route: DesignCanvas with 4 artboards
        ├── dashboard/
        │   ├── layout.tsx        — auth guard + top nav
        │   ├── page.tsx          — org list + projects per org
        │   ├── organization/[slug]/page.tsx  — org overview: 30-day totals, top models, project list
        │   └── project/[projectId]/page.tsx  — project view: models, token totals, deliverables table
        └── api/
            ├── auth/[...nextauth]/
            ├── register/
            └── v1/
                ├── usage-events/                      — POST ingest (bearer auth, batch ≤500)
                ├── projects/[projectId]/summary/      — GET cost+token rollup with date range
                ├── projects/[projectId]/deliverables/ — GET list + POST create
                ├── deliverables/[deliverableId]/      — GET + PATCH + DELETE
                ├── deliverables/[deliverableId]/link-events/  — POST link by eventIds or runId
                └── organizations/[organizationId]/summary/    — GET org-level rollup
```

---

## What's Built (Complete)

- **Auth flow:** register, login, sign-out, JWT session, protected routes
- **Ingest API** (`POST /api/v1/usage-events`): bearer token auth, Zod validation, batch ≤500, pricing snapshot at ingest, deduplication, per-event error isolation
- **Project summary API** — cost+token rollup with configurable date range (`from`/`to`)
- **Organization summary API** — org-level rollup
- **Deliverables CRUD** — GET/POST/PATCH/DELETE with SHA-256 hash and char count
- **Link-events API** — link deliverables to usage events by event IDs or `runId`
- **Dashboard pages** — org list, org overview (30-day cost by project + top models), project view (top models, token totals, deliverables table with USD/1k-chars metric)
- **Marketing landing page** — hero, pain cards, mock dashboard preview with SVG area charts, sticky header, footer
- **Design lab** (`/design`) — Figma-like pan/zoom canvas, 4 artboards, live theme tweaks (accent color, dark/light mode), drag-to-reorder, focus overlay, state persistence via Omelette bridge
- **Static standalone preview** (`Apostrophe Meter.html`) — Babel in-browser, no server
- **Design system CSS** (`colors_and_type.css`) — color primitives + semantic tokens, typography scale, spacing, radii, shadows, motion tokens
- **Seed data** — demo user, "Demo Organization", "Default Project", 1 API key (printed to console), 5 pricing entries (gpt-4o, gpt-4o-mini, gpt-4-turbo, claude-3-5-sonnet, claude-3-5-haiku)

---

## What Needs to Be Built (Gaps)

### High Priority — Core Product Gaps

1. **API key management UI** — No UI to create, list, or revoke `ProjectApiKey` records. Currently keys only exist via seed. The project page shows a placeholder note about this.

2. **Organization + project creation UI** — Orgs and projects exist only via seed. No UI or API route to create them. Users who register have no path to create their own org/project.

3. **Dashboard charts / data visualizations** — Real dashboard pages are plain text + tables. The marketing landing has hand-crafted SVG area charts, but the authenticated dashboard has none. Cost-over-time line charts are the most obvious gap.

4. **Date range picker on dashboard pages** — Summary APIs accept `from`/`to` params but dashboard pages hardcode "last 30 days" with no UI to change the range.

5. **Budget alerts** — The marketing landing prominently features a "Budget alert: search-agent · 84% of $250" widget. No budget threshold model, alerting logic, or notification system exists in the schema or codebase.

### Medium Priority — Team & Admin Features

6. **Team management / user invitations** — `OrganizationMember` has `OWNER | MEMBER` roles, but no UI or API to invite users, manage roles, or remove members.

7. **Pricing table admin UI** — `PricingModel` records only added via seed. No API or UI to add pricing for new models or update existing entries.

8. **Pagination** — Deliverables and usage event lists have no pagination. Will break at scale.

### Lower Priority / Polish

9. **`@apostrophe/meter` SDK** — Marketing landing shows `import { meter } from '@apostrophe/meter'` but no such package exists. Needed to close the "getting started" loop for real users.

10. **`provider_api` ingest source** — `UsageEventSource` enum includes `provider_api` but only `client_rest` is used. No provider-side webhook/polling integration.

11. **Design lab artboards** — `LandingB.tsx`, `DashboardA.tsx`, `DashboardB.tsx` are sparse wireframes. `design-lab/Shared.jsx` is completely empty.

12. **Self-hosted fonts** — `colors_and_type.css` references a local `fonts/` directory that doesn't exist. Currently falls back to Google Fonts CDN.

---

## Permissions & Integrations

See [.claude/permissions.md](.claude/permissions.md) for what Claude Code can do autonomously vs. what requires confirmation.

See [.claude/integrations.md](.claude/integrations.md) for all tool/service integrations — project dependencies, available MCP servers, and integrations that still need to be built.

---

## Key Patterns & Conventions

- All API routes use Zod schemas for request validation
- API key auth uses SHA-256 hashing via `src/lib/ingest-auth.ts`
- Access control for project/org routes via `src/lib/project-access.ts`
- Prisma `Decimal` fields (cost) are converted to JS numbers/strings via `src/lib/json.ts`
- Design system tokens are CSS custom properties; Tailwind config maps them via `var(--token-name)`
- The `/design` route hosts a developer-only Figma-like canvas — not a user-facing feature
