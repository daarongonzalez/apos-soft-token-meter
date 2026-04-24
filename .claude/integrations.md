# Tool & Service Integrations

This file tracks every tool, service, and MCP integration available or used in this project — what's configured, what's connected, and what still needs setup.

---

## Project Dependencies (In Codebase)

These are the services and tools wired directly into the app's source code.

| Service | Role | Status | Config Location |
|---|---|---|---|
| **PostgreSQL 16** | Primary database | ✅ Running via Docker | `docker-compose.yml`, `DATABASE_URL` in `.env` |
| **Prisma 6** | ORM + migrations | ✅ Configured | `prisma/schema.prisma`, `prisma/seed.ts` |
| **NextAuth v5 beta** | Authentication (credentials + JWT) | ✅ Configured | `src/auth.ts`, `AUTH_SECRET` in `.env` |
| **@auth/prisma-adapter** | NextAuth ↔ Prisma session storage | ✅ Configured | `src/auth.ts` |
| **bcryptjs** | Password hashing | ✅ In use | `src/auth.ts`, `src/app/api/register/route.ts` |
| **Zod 3** | API request validation | ✅ In use | All `src/app/api/v1/` route handlers |
| **Tailwind CSS 3** | Utility styling | ✅ Configured | `tailwind.config.ts`, `postcss.config.mjs` |
| **Google Fonts** | Overpass + Manrope font loading | ✅ In use (CDN) | `src/app/layout.tsx` |

---

## Claude Code MCP Servers (Global — Available in This Session)

These MCP integrations are connected at the Claude account level and available in any Claude Code session. None are project-specific yet — they can be used for project tasks (e.g. posting to Slack, creating Linear tickets) but are not wired into the app's source code.

| MCP Server | What It Does | Auth Status |
|---|---|---|
| **Slack** | Read/send messages, search channels | Needs auth |
| **Linear** | Create/update issues and projects | Needs auth |
| **Notion** | Read/write pages and databases | Available |
| **Google Drive** | Read/write Drive files | Needs auth |
| **PostHog** | Query product analytics events | Needs auth |
| **Intercom** | Read/write customer conversations | Needs auth |
| **Attio** | CRM — read/write contacts and deals | Needs auth |
| **CustomerIO (CIO)** | Marketing automation | Needs auth |
| **Fireflies MCP** | Meeting transcripts and notes | Needs auth |

> **To authenticate an MCP server:** ask Claude Code to connect to it by name and it will walk through the OAuth flow.

---

## Integrations That Should Be Built (Product Gaps)

These are integrations the product *needs* that don't exist yet in the codebase.

| Integration | Why Needed | Priority |
|---|---|---|
| **`@apostrophe/meter` SDK** | The marketing landing shows `import { meter } from '@apostrophe/meter'` — this npm package doesn't exist yet. Needed for the developer getting-started flow. | High |
| **LLM provider webhooks / `provider_api` source** | `UsageEventSource` enum has a `provider_api` value but no implementation. Would allow metering directly from provider-side callbacks rather than requiring client instrumentation. | Medium |
| **Email / notification delivery** | Budget alerts (a core marketing promise) require sending alerts somewhere. No email provider (Resend, SendGrid, etc.) is integrated. | Medium |
| **Stripe or billing provider** | If Apostrophe Meter is a paid SaaS, billing for seats or usage isn't wired. No billing model or payment provider in the schema. | Low (future) |

---

## Local Dev Setup Checklist

- [ ] Copy `.env.example` → `.env` and fill in `AUTH_SECRET`, `DATABASE_URL`, `DEMO_USER_*`
- [ ] `docker compose up -d` — start Postgres
- [ ] `npm install`
- [ ] `npm run db:push` — apply schema to DB
- [ ] `npm run db:seed` — create demo user, org, project, pricing entries
- [ ] `npm run dev` — start Next.js dev server on `http://localhost:3000`
- [ ] Note the API key printed to console by the seed script
