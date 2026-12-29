# AGENTS.md — Ajaia Docs

Guidance for AI coding agents and contributors working in this repository. Read this file before making changes.

> **Location:** Lives at `docs/AGENTS.md` (repo root keeps only `README.md` as Markdown). Next.js may regenerate a root `AGENTS.md` on `next dev`; that file is gitignored—use this document as the source of truth.

---

## Product overview

**Ajaia Docs** is a lightweight collaborative document editor (assignment demo), inspired by Google Docs but intentionally scoped small.

**Primary user journey:** sign in as a demo user → create or import a document → edit rich text with auto-save → share with another user → collaborator sees it under **Shared with me** and can edit → persistence survives refresh.

**Product goals**

- Ship a credible **end-to-end** slice: create, rename, edit, save, reopen, import, share.
- Make **ownership vs shared access** obvious in the UI.
- Stay reviewable in ~5 minutes (seeded users, no real auth provider).

**Explicitly out of scope** (do not expand unless asked)

- Real-time multi-cursor collaboration (Yjs/Liveblocks).
- View-only / comment-only share roles (all shares are edit-capable).
- Production OAuth, email verification, billing.
- Full `.docx` layout fidelity (import is plain-text extraction).
- Version history, comments, PDF/Markdown export.

More product/architecture detail: [architecture.md](./architecture.md). Full doc index: [README.md](./README.md).

---

## Tech stack

| Layer | Choice | Notes |
|-------|--------|--------|
| Framework | **Next.js 16** (App Router) | `src/app/` routes; Route Handlers for JSON API |
| UI | **React 19**, **Tailwind CSS 4** | Utility classes; TipTap editor styles in `globals.css` |
| Editor | **TipTap 3** + StarterKit | Content stored as **ProseMirror JSON** (string in DB) |
| ORM / DB | **Prisma 5** + **SQLite** | `file:./dev.db` locally; `/data/prod.db` in Docker |
| Sessions | **iron-session** | Encrypted cookie; `userId` in session |
| File import | **mammoth** (`.docx` text), custom parser (`.txt`/`.md`) | See `src/lib/tiptap-import.ts` |
| Tests | **Vitest** | Node environment; colocated `*.test.ts` under `src/lib/` |
| Tooling | TypeScript 5, ESLint (`eslint-config-next`), Turbopack in dev |

**Next.js config note:** `cacheComponents: false` in [next.config.ts](../next.config.ts) — cookie/session reads must not be blocked by static prerender rules.

---

## Getting started

See [README § Local setup](../README.md#local-setup) for full instructions.

**Option A — Node:** Node.js 20+, npm 10+.

```bash
cp .env.example .env
npm install
npx prisma migrate dev    # or: npm run db:migrate
npm run db:seed
npm run dev                 # http://localhost:3000
```

**Option B — Docker:** `docker build` + `docker run` (migrations + seed on start). Same commands as README Option B.

**Demo users** (after seed):

| Name | Email |
|------|--------|
| Alice Chen | `alice@ajaia.demo` |
| Bob Martinez | `bob@ajaia.demo` |
| Carol Okonkwo | `carol@ajaia.demo` |

**Common commands**

| Script | Purpose |
|--------|---------|
| `npm run dev` | Development server |
| `npm run build` | `prisma generate` + production build |
| `npm start` | Serve production build |
| `npm test` | Unit tests |
| `npm run lint` | ESLint |
| `npm run db:seed` | Reset demo users + sample doc |
| `npm run db:reset` | Migrate reset + seed (destructive) |

**Environment variables** (see [.env.example](../.env.example))

- `DATABASE_URL` — SQLite URL, e.g. `file:./dev.db`
- `SESSION_SECRET` — **≥ 32 characters** (required by `getSessionOptions()`)

---

## Project structure

```
Ajaia/
├── README.md                  # Only Markdown at repo root
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── src/
│   ├── app/                   # Pages + /api route handlers
│   ├── components/
│   └── lib/
├── docs/                      # All other documentation
│   ├── README.md              # Doc index
│   ├── AGENTS.md              # This file
│   ├── architecture.md
│   ├── ai-workflow.md
│   └── submission/
│       ├── checklist.md
│       └── video-url.txt
├── samples/welcome.md         # Sample import file
├── Dockerfile
└── vitest.config.ts
```

**Import alias:** `@/*` → `src/*` (see [tsconfig.json](../tsconfig.json)).

---

## Architecture and data flow

```text
Browser (client components)
    │  fetch() + cookies (same-origin)
    ▼
Next.js Route Handlers  (/api/*)
    │  requireUser() / document-access helpers
    ▼
Prisma → SQLite
```

**Server Components** (`dashboard/page.tsx`, `documents/[id]/page.tsx`):

- Call `getCurrentUser()`; `redirect("/login")` if missing.
- Load data with Prisma; pass serializable props to client children.

**Client Components** (`"use client"`):

- Login, dashboard actions, editor, share dialog, TipTap.
- Talk to backend **only** via `/api/*` (no direct Prisma in client code).

**Save model:** `DocumentEditorClient` keeps title/content in refs, PATCHes `/api/documents/[id]` every ~3s and on title blur. Editor remount key includes `updatedAt` after import refresh.

---

## Design patterns

1. **Thin Route Handlers, fat `lib/`**  
   HTTP status mapping and JSON shape in `route.ts`; authz and domain rules in `src/lib/*`.

2. **Centralized authorization**  
   - `userCanAccessDocument(userId, documentId)` — read/update body & title content.  
   - `userOwnsDocument(userId, documentId)` — rename, delete, share.  
   Never duplicate ad-hoc `where` clauses in new routes without extending these helpers.

3. **Fail closed**  
   - Missing session → `401` on API, redirect on pages.  
   - No access to document → `404` (not `403`) to avoid leaking IDs.

4. **RSC + client island**  
   - Server page validates access and loads initial JSON.  
   - Client island owns interactivity (TipTap, dialogs, polling save).

5. **Content as TipTap JSON string**  
   - `Document.content` is `JSON.stringify(ProseMirror document)`.  
   - Use `parseStoredContent()` / `plainTextToTiptap()` / `defaultEmptyDoc()` from `tiptap-import.ts`.

6. **Prisma singleton**  
   - Import `prisma` from `@/lib/prisma` only; global cached in dev to avoid connection churn.

---

## Low-level coding principles

When editing this codebase:

- **Minimize scope** — Match existing style; no drive-by refactors.
- **Keep conventions** — Tailwind utility classes, `camelCase` files, named exports for lib, default export for pages.
- **API responses** — `{ error: string }` on failure; use 400/401/403/404/500 consistently with existing routes.
- **No secrets in repo** — `.env` is gitignored; document new vars in `.env.example`.
- **SQLite migrations** — Schema changes require `prisma migrate dev` and committed migration SQL.
- **React 19 / ESLint** — Avoid synchronous `setState` at the start of `useEffect` bodies (see `ShareDialog`); prefer fetch-then-setState in async callbacks or event handlers.
- **TipTap** — `immediatelyRender: false` on `useEditor` (SSR). Extend via StarterKit + explicit extensions in `RichTextEditor.tsx`.

**Do not**

- Enable `cacheComponents` without re-validating every auth route.
- Upgrade to Prisma 8+ without a deliberate migration plan (project pinned to Prisma 5).
- Add a second state store (Redux, etc.) for document content; refs + PATCH are intentional.

---

## Authentication

- **Demo login:** `POST /api/auth/login` with `{ email }` — no password.
- **Session:** `iron-session` cookie; `session.userId` set on login, cleared on logout.
- **Server:** `getCurrentUser()`, `requireUser()` from `@/lib/auth`.
- **Pages:** Server components redirect unauthenticated users to `/login`.

---

## Authorization matrix

| Action | Owner | Shared collaborator |
|--------|-------|---------------------|
| Open / read | ✓ | ✓ |
| Edit body | ✓ | ✓ |
| Rename title | ✓ | ✗ (API 403) |
| Share | ✓ | ✗ |
| Delete | ✓ | ✗ |
| Import append | ✓ | ✓ (if can access doc) |

---

## API reference (quick)

Full spec and testing (Swagger, curl, `api.http`): **[api.md](./api.md)** · [openapi.yaml](./openapi.yaml)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/api/users` | No | List demo users (login UI) |
| POST | `/api/auth/login` | No | Create session |
| POST | `/api/auth/logout` | Session | Destroy session |
| GET | `/api/auth/me` | Session | Current user |
| GET/POST | `/api/documents` | Session | List owned/shared; create doc |
| GET/PATCH/DELETE | `/api/documents/[id]` | Session + access | Load/update/delete |
| GET/POST | `/api/documents/[id]/share` | Owner | List users/shares; grant share |
| POST | `/api/documents/import` | Session | Multipart `file`; optional `documentId` to merge |

**Import limits:** `.txt`, `.md`, `.docx` only; max 2MB (`tiptap-import.ts`).

---

## Testing and verification

Before submitting a PR or large change:

```bash
npm run lint
npm test
npm run build
```

Manual smoke: Alice shares → Bob edits → refresh both browsers.

Add unit tests next to pure functions in `src/lib/` (see `tiptap-import.test.ts`). Prefer testing parsers and validators over mocking Prisma unless building integration tests.

---

## Deployment (agents should know)

- File-based SQLite needs **persistent disk** (Docker volume, Railway/Render volume). Not suitable for pure Vercel serverless without swapping to Turso/Neon.
- Production must set `SESSION_SECRET` and `DATABASE_URL` (e.g. `file:/data/prod.db`).
- See [README.md](../README.md) § Deployment and [Dockerfile](../Dockerfile).

---

## Related documentation

| File | Contents |
|------|----------|
| [README.md](./README.md) | Documentation index (this folder) |
| [../README.md](../README.md) | Human setup, demo accounts, deploy |
| [architecture.md](./architecture.md) | Tradeoffs, diagram, deprioritized features |
| [ai-workflow.md](./ai-workflow.md) | How AI was used on this assignment |
| [submission/checklist.md](./submission/checklist.md) | Reviewer / submission checklist |

---

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from the repository root) before writing any code. Heed deprecation notices.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->