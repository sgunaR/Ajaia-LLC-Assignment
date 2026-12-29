# Ajaia Docs

A lightweight collaborative document editor built for the Ajaia full-stack assignment. It covers rich-text editing, file import, document sharing, and SQLite persistence with demo-user sign-in.

## Live demo

| | |
|--|--|
| **App** | https://ajaia-llc-assignment.onrender.com |
| **Walkthrough video** | https://youtu.be/LorN38GQBm8 |
| **API (Swagger)** | https://ajaia-llc-assignment.onrender.com/api-docs |

Local setup and deploy: see sections below. Submission checklist: [`SUBMISSION.md`](./SUBMISSION.md).

## Demo accounts (sharing flow)

After seeding (see [Local setup](#local-setup) — npm or Docker):

| User  | Email              | Role in demo        |
|-------|--------------------|---------------------|
| Alice | `alice@ajaia.demo` | Owns sample doc     |
| Bob   | `bob@ajaia.demo`   | Share target        |
| Carol | `carol@ajaia.demo` | Alternate share target |

**Suggested reviewer flow:** Sign in as Alice → open a document → **Share** with Bob → sign out → sign in as Bob → see the doc under **Shared with me** → edit and refresh to confirm persistence.

## Features

- Create, rename, auto-save, and delete documents
- Rich text: bold, italic, underline, headings (H1–H3), bullet/numbered lists (TipTap)
- Import `.txt`, `.md`, or `.docx` (text extraction) as a new document or append to the current doc
- Owner vs shared lists on the dashboard; owner-only rename/delete/share
- Encrypted cookie session (`iron-session`) with seeded demo users (no passwords)

## Prerequisites

**Option A — Node (development):** Node.js 20+, npm 10+

**Option B — Docker (production-like demo):** [Docker](https://docs.docker.com/get-docker/) 24+

## Local setup

Open the app at [http://localhost:3000](http://localhost:3000). Demo users are seeded automatically (npm step below) or on container start (Docker).

### Option A: Node + npm (hot reload)

```bash
cp .env.example .env
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Use this while developing. Edits reload without rebuilding the image.

### Option B: Docker 

Build and run a production image locally. The entrypoint runs migrations and seeds demo users before `npm start`.

```bash
docker build -t ajaia-docs .

docker run --rm -p 3000:3000 -v ajaia-docs-data:/data \
  -e SESSION_SECRET="local-docker-demo-secret-at-least-32-chars" \
  ajaia-docs
```

| Flag / env | Purpose |
|------------|---------|
| `-p 3000:3000` | App on [localhost:3000](http://localhost:3000) |
| `-v ajaia-docs-data:/data` | Persist SQLite across container restarts |
| `SESSION_SECRET` | Required (≥ 32 characters); not read from `.env` inside the container |

Stop with `Ctrl+C`. Data remains in the Docker volume `ajaia-docs-data`. To reset: `docker volume rm ajaia-docs-data` and run again.

**Video tip:** Show Option B end-to-end (build → run → browser → Alice/Bob share flow) to prove deployability without a cloud account.

## Scripts

| Command            | Description                          |
|--------------------|--------------------------------------|
| `npm run dev`      | Development server                   |
| `npm run build`    | Production build                     |
| `npm start`        | Run production build                 |
| `npm test`         | Unit tests (import helpers)          |
| `npm run db:seed`  | Reset demo users + welcome document  |
| `npm run db:reset` | Reset DB and re-run migrations+seed  |

## Environment variables

| Variable         | Description                                      |
|------------------|--------------------------------------------------|
| `DATABASE_URL`   | SQLite path, e.g. `file:./dev.db`                |
| `SESSION_SECRET` | At least 32 characters for session encryption    |

## Deployment

### Render (recommended for live demo URL)

**Ready to deploy:** root **`render.yaml`** + [docs/deployment-render.md](./docs/deployment-render.md).

1. Push to GitHub → Render → **New Blueprint** (or manual Web Service).
2. Use a **persistent disk** at `/var/data` and **Starter** plan (or higher).
3. Env: `DATABASE_URL=file:/var/data/prod.db`, `SESSION_SECRET` (≥ 32 chars).

First deploy runs migrations and seeds demo users if the DB is empty.

### Docker (any host)

```bash
docker build -t ajaia-docs .
docker run -d -p 3000:3000 -v ajaia-data:/data \
  -e SESSION_SECRET="<random-32+-char-string>" \
  --name ajaia-docs \
  ajaia-docs
```

`DATABASE_URL` defaults to `file:/data/prod.db` in the image.

> Vercel serverless is a poor fit for file-based SQLite without an external DB (e.g. Turso/Neon).

## File import limits

- Types: `.txt`, `.md`, `.docx`
- Max size: 2 MB
- `.docx` uses plain-text extraction (formatting not preserved)

## Documentation

Root: **`README.md`**, **`AGENTS.md`**, **`SUBMISSION.md`**, **`VIDEO_URL.txt`**. Other docs under **`docs/`**.

| Doc | Link |
|-----|------|
| **Index** (start here for all docs) | [docs/README.md](./docs/README.md) |
| REST API & Swagger | [docs/api.md](./docs/api.md) · **local UI:** [/api-docs](http://localhost:3000/api-docs) (when running) |
| Architecture | [docs/architecture.md](./docs/architecture.md) |
| AI workflow | [docs/ai-workflow.md](./docs/ai-workflow.md) |
| Submission checklist | [docs/submission/checklist.md](./docs/submission/checklist.md) |
| AI / agent guide | [AGENTS.md](./AGENTS.md) |