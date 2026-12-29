# Architecture note

## Product slice

Within the 4–6 hour budget, the app optimizes for an end-to-end **create → edit → import → share → reopen** loop rather than Google Docs parity.

### In scope (shipped)

| Area | Decision |
|------|----------|
| Editor | TipTap on ProseMirror JSON stored in SQLite |
| Auth | Demo-user picker + cookie session (fast to review, no email infra) |
| Sharing | `DocumentShare` join table; dashboard splits **My documents** vs **Shared with me** |
| Save model | Client-side debounced PATCH every 3s + on title blur |
| Import | `.txt` / `.md` line parser + Mammoth text for `.docx`; new doc or append |
| API | Next.js Route Handlers with explicit access checks |

### Intentionally deprioritized

- Real-time multi-cursor collaboration
- Granular roles (view vs comment vs edit) — all shares are edit-capable
- Password/OAuth production auth
- Rich `.docx` layout import (HTML pipeline)
- Version history, comments, PDF export

### Next 2–4 hours

1. Postgres/Turso adapter + hosted deploy template
2. Presence indicators (last editor + timestamp)
3. HTML-aware `.docx` import via `@tiptap/html`
4. API integration tests with seeded DB

## System diagram

```mermaid
flowchart LR
  Browser[Browser UI]
  API[Next.js API routes]
  DB[(SQLite)]
  Browser -->|REST + cookies| API
  API --> DB
```

## Data model

- **User** — demo identities
- **Document** — `title`, `content` (TipTap JSON string), `ownerId`
- **DocumentShare** — unique `(documentId, sharedWithId)`

Access rule: read/update if `ownerId` matches **or** a share row exists. Rename/delete/share require ownership.

## Key files

| Path | Responsibility |
|------|----------------|
| `src/lib/tiptap-import.ts` | Text/markdown-lite → TipTap JSON |
| `src/lib/document-access.ts` | Authorization helpers |
| `src/components/RichTextEditor.tsx` | TipTap wiring |
| `src/app/api/documents/**` | CRUD, share, import |

## Verification

- `npm test` — import parser unit tests
- Manual — Alice shares to Bob, Bob edits, refresh persists
- `npm run build` — production TypeScript + Next build