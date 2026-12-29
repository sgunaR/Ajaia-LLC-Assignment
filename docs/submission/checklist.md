# Submission checklist

Use this file as the assignment **SUBMISSION.md** when packaging your Google Drive folder (only `README.md` lives at the repo root).

## Included in this folder

| Item | Location |
|------|----------|
| Source code | Repository root |
| README (setup & run) | [README.md](../../README.md) |
| Architecture note | [architecture.md](../architecture.md) |
| AI workflow note | [ai-workflow.md](../ai-workflow.md) |
| Documentation index | [docs/README.md](../README.md) |
| Agent guide | [AGENTS.md](../AGENTS.md) |
| Walkthrough video URL | [video-url.txt](./video-url.txt) — **replace before submit** |
| Demo credentials | [README § Demo accounts](../../README.md#demo-accounts-sharing-flow) |

## Live product URL

**Replace with your deployed URL before submit**, for example:

`https://<your-service>.up.railway.app`

Deploy steps: see [README § Deployment](../../README.md#deployment).

## What works end-to-end

- [x] Create / rename / edit / auto-save / reopen documents
- [x] Rich text formatting toolbar
- [x] Import `.txt`, `.md`, `.docx` (new doc + append)
- [x] Share with another seeded user; owned vs shared lists
- [x] SQLite persistence across refresh
- [x] `npm test` (import helpers)
- [x] Production `npm run build`

## Partial / incomplete

| Item | Status |
|------|--------|
| Live URL in form | **You must deploy** and paste link |
| Walkthrough video | **You must record** 3–5 min Loom/YouTube |
| `.docx` formatting | Text only via Mammoth |
| Role-based permissions | All shares can edit |

## Next 2–4 hours if extended

- Hosted deploy automation (Railway template)
- Integration tests for share API
- View-only share role
- Optional: export Markdown

## Reviewer quick test (≈5 min)

1. Open live URL → sign in as `alice@ajaia.demo`
2. Create doc → format text → wait for “Saved” → refresh
3. Share with Bob → sign out → `bob@ajaia.demo` → **Shared with me**
4. Import a `.md` file from dashboard (e.g. `samples/welcome.md`)