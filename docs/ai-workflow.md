# AI workflow note

## Tools used

- **Cursor (Composer)** — primary implementation agent: scaffolding, API routes, UI, Prisma schema, Docker, docs
- **Model assistance** — dependency choices (TipTap, Prisma 5 + SQLite, iron-session) and tradeoff write-ups

No paid third-party codegen services were used.

## Where AI sped things up

- Boilerplate: Next.js app layout, REST route structure, TipTap toolbar wiring
- Prisma schema and migration for users, documents, shares
- Markdown deliverables under `docs/` (architecture, submission, index)
- Dockerfile + entrypoint for reviewable hosted deploy

## What was changed or rejected

| AI suggestion | Action |
|---------------|--------|
| Prisma 8 `orm init` | **Rejected** — CLI friction; pinned **Prisma 5** + hand-written schema |
| `cacheComponents: true` (Next 16 default) | **Rejected** — broke session/cookie SSR; disabled in `next.config.ts` |
| Full OAuth/NextAuth | **Rejected** — out of timebox; demo-user login instead |
| Real-time Yjs collaboration | **Rejected** — stretch only; would crowd core sharing demo |

## How correctness was verified

1. **`npm test`** — heading/list import mapping
2. **`npm run build`** — TypeScript + production compile
3. **`npm run db:seed`** — reproducible demo users
4. **Manual flows** — login swap, share dialog, auto-save after refresh, import create/merge

## Judgment retained by human direction

Scope cuts (no realtime, no RBAC) were explicit product choices. AI drafts were reviewed for auth checks on every document mutation and for UI clarity (owner vs shared badges).