# Submission checklist

Use **[SUBMISSION.md](../../SUBMISSION.md)** at repo root (or this checklist) for Google Drive. Root docs: `README.md`, `AGENTS.md`, `VIDEO_URL.txt`.

## Included in this folder

| Item | Location |
|------|----------|
| Source code | Repository root |
| README (setup & run) | [README.md](../../README.md) |
| Architecture note | [architecture.md](../architecture.md) |
| AI workflow note | [ai-workflow.md](../ai-workflow.md) |
| Documentation index | [docs/README.md](../README.md) |
| Agent guide | [AGENTS.md](../../AGENTS.md) |
| Walkthrough video URL | https://youtu.be/LorN38GQBm8 · [video-url.txt](./video-url.txt) |
| Demo credentials | [README § Demo accounts](../../README.md#demo-accounts-sharing-flow) |

## Live product URL

https://ajaia-llc-assignment.onrender.com

Deploy notes: [deployment-render.md](../deployment-render.md) · [README § Deployment](../../README.md#deployment)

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
| Live URL | https://ajaia-llc-assignment.onrender.com |
| Walkthrough video | https://youtu.be/LorN38GQBm8 |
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