# Apostrophe Software — Token Meter (V.1)

Next.js app with Prisma + Postgres: ingest AI usage events with project API keys, snapshot pricing, roll up costs by project and organization, and compare linked spend to deliverable output size (USD per 1k output characters).

## Prerequisites

- Node 20+
- Docker (for local Postgres), or any Postgres URL

## Setup

1. Copy environment variables:

   ```bash
   cp .env.example .env
   ```

   Set `AUTH_SECRET` (e.g. `openssl rand -base64 32`), `DATABASE_URL`, and optional `DEMO_USER_EMAIL` / `DEMO_USER_PASSWORD` for the seed user.

2. Start Postgres:

   ```bash
   docker compose up -d
   ```

3. Install dependencies and apply schema:

   ```bash
   npm install
   npx prisma db push
   npm run db:seed
   ```

   The seed prints a **one-time ingest API key** (`tm_live_...`). Save it for `POST /api/v1/usage-events`.

4. Run the app:

   ```bash
   npm run dev
   ```

   - App: [http://localhost:3000](http://localhost:3000)
   - Sign in with the demo user from `.env` / seed defaults.
   - **Design lab** (bundled canvas): [http://localhost:3000/design](http://localhost:3000/design)
   - **Static design file** (Babel in browser): serve the repo root (e.g. `npx serve .`) and open `Apostrophe Meter.html`.

## API (V.1)

- `POST /api/v1/usage-events` — Bearer project API key; body `{ "events": [...] }`.
- `GET /api/v1/projects/:projectId/summary` — session auth; query `from`, `to` (ISO).
- `GET /api/v1/organizations/:organizationId/summary` — session auth.
- `GET` / `POST /api/v1/projects/:projectId/deliverables` — session auth.
- `GET` / `PATCH` / `DELETE /api/v1/deliverables/:deliverableId` — session auth.
- `POST /api/v1/deliverables/:deliverableId/link-events` — body `{ "usageEventIds": [] }` or `{ "runId": "..." }`.

## Brand assets

`colors_and_type.css` references local `fonts/` files. Add Overpass and Manrope files there, or adjust `@font-face` paths for your deployment.
