# SUBMISSION.md — Ajaia Full Stack Assignment

| Deliverable | Link or location |
|-------------|------------------|
| **Source code** | https://github.com/sgunaR/Ajaia-LLC-Assignment |
| **Live product URL** | https://ajaia-llc-assignment.onrender.com |
| **Walkthrough video** | https://youtu.be/LorN38GQBm8 |
| **README** | `README.md` |
| **Architecture note** | `docs/architecture.md` |
| **AI workflow note** | `docs/ai-workflow.md` |
| **Video URL file** | `VIDEO_URL.txt` |
| **API docs (Swagger)** | https://ajaia-llc-assignment.onrender.com/api-docs |

## Demo credentials

Sign in at https://ajaia-llc-assignment.onrender.com/login (no password):

| Email |
|--------|
| `alice@ajaia.demo` |
| `bob@ajaia.demo` |
| `carol@ajaia.demo` |

## What works end-to-end

- Document create / rename / edit / auto-save / reopen / delete (owner)
- Rich text toolbar (TipTap)
- Import `.txt`, `.md`, `.docx` (text extraction)
- Share documents; **My documents** vs **Shared with me**
- SQLite persistence; `npm test`; `npm run build`

## Partial / limits

- `.docx`: plain text only
- All shares can edit (no view-only role)
- No real-time multi-user cursors
- E2E tests not included

## Reviewer quick test

1. Video: https://youtu.be/LorN38GQBm8  
2. Live app → Alice → create/edit → share with Bob → Bob → **Shared with me**