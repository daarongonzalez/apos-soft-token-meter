# Claude Code Permissions

This file documents what Claude Code is allowed to do autonomously in this project, what requires confirmation, and what is off-limits.

---

## Allowed Without Confirmation

### File Operations
- Read any file in the project directory
- Edit source files (`src/`, `prisma/`, `design-lab/`, `colors_and_type.css`, config files)
- Create new files within the project directory
- Write `CLAUDE.md`, `CLAUDE-compressed.md`, `.claude/` files

### Shell / Dev Commands
- `npm run dev` — start the dev server
- `npm run build` — build the project
- `npm run lint` — run ESLint
- `npm run db:push` — push Prisma schema changes to the local DB
- `npm run db:seed` — seed the database
- `npm run db:studio` — open Prisma Studio
- `npx prisma generate` — regenerate the Prisma client
- `docker compose up -d` — start the Postgres container
- `docker compose down` — stop the Postgres container
- `git status`, `git diff`, `git log` — read-only git inspection

### Database
- Read/query the local development database
- Run `prisma db push` and `prisma generate` against the local dev DB
- Run seed scripts against the local dev DB

---

## Requires User Confirmation

- **Git commits** — always confirm message and staged files before committing
- **Git push** — always confirm before pushing to any remote
- **Force push / destructive git ops** — always confirm; warn if targeting main/master
- **`prisma migrate` in production** — confirm before running any migration against a non-local database
- **Deleting files** — confirm before deleting any source file
- **Installing or removing npm packages** — confirm package name and reason
- **Modifying `.env`** — confirm before writing secrets or changing connection strings
- **Creating pull requests or GitHub issues** — confirm title, body, and target branch
- **Sending Slack messages, emails, or any external communication** — always confirm content and recipient

---

## Off-Limits (Never Do Without Explicit User Instruction)

- Push to `main` or `master` branches
- Drop or truncate database tables in any non-local environment
- Delete `.env` or any file containing secrets
- Commit files that may contain secrets (`.env`, credentials, private keys)
- Modify CI/CD pipeline files without explicit instruction
- Bypass git hooks (`--no-verify`)
- Access or modify any system outside this project directory without explicit instruction
