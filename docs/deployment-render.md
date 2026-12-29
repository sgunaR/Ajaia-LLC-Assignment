# Deploy on Render

The app is **ready for Render** with `render.yaml` and `scripts/render-start.sh`.

## Requirements

| Requirement | Why |
|-------------|-----|
| **Persistent disk** | SQLite must survive deploys/restarts |
| **Starter plan or higher** | Free web services have **no disk** — SQLite data would be lost |
| **`SESSION_SECRET`** | ≥ 32 characters (`iron-session`) |
| **`DATABASE_URL`** | `file:/var/data/prod.db` (must match disk mount) |

## Option A — Blueprint (fastest)

1. Push this repo to GitHub.
2. [Render Dashboard](https://dashboard.render.com/) → **New** → **Blueprint**.
3. Connect the repo; Render reads **`render.yaml`** at the root.
4. Deploy. On first boot: migrations + **seed-if-empty** (Alice/Bob/Carol demo users).
5. Open the service URL → `/login`.

After deploy, set **`SESSION_SECRET`** in the dashboard if you did not use `generateValue`, and confirm it is **at least 32 characters**.

Swagger: `https://ajaia-llc-assignment.onrender.com/api-docs`

## Option B — Docker Web Service (manual UI)

Use this if Render shows **Language: Docker** for your repo.

| Setting | Value |
|---------|--------|
| **Branch** | `main` |
| **Compute** | **Starter ($7/mo) or higher** — not Free |
| **Env `SESSION_SECRET`** | Random string, **≥ 32 characters** |
| **Env `DATABASE_URL`** | `file:/data/prod.db` (optional; Dockerfile default) |
| **Do not set `PORT` manually** | Render injects `PORT`; `docker-entrypoint.sh` uses it |

**Advanced → Disk (required)**

| Field | Value |
|-------|--------|
| Mount path | `/data` |
| Size | 1 GB |

Our `Dockerfile` stores SQLite at `file:/data/prod.db`. Without a disk, data is lost on every deploy.

**Health check path (optional):** `/login`

After deploy: `https://ajaia-llc-assignment.onrender.com/login` and `/api-docs`.

## Option C — Manual Node Web Service

1. **New** → **Web Service** → connect repo.
2. **Runtime:** Node (not Docker)
3. **Build command:** `npm ci && npm run build`  
4. **Start command:** `bash scripts/render-start.sh`  
5. **Environment:**

   | Key | Value |
   |-----|--------|
   | `NODE_VERSION` | `22.12.0` |
   | `DATABASE_URL` | `file:/var/data/prod.db` |
   | `SESSION_SECRET` | long random string (≥ 32 chars) |

6. **Disks** → Add disk: mount **`/var/data`**, size 1 GB.
7. Deploy.

## What the start script does

1. `prisma migrate deploy` on the disk-backed DB (migrations do **not** run at build time — the disk is only mounted when the service runs).
2. `prisma/seed-if-empty.ts` — demo users **only if the DB has no users** (safe on redeploy).
3. `npm start` (Next.js reads `PORT` from Render).

## Verify

- `https://<app>/login` — pick Alice
- Create doc, share with Bob, sign in as Bob → **Shared with me**
- `https://<app>/api-docs` — OpenAPI Swagger UI

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Build fails on `npm ci` | Repo includes `.npmrc` (`legacy-peer-deps=true`) |
| 500 on login / DB errors | Disk mounted at `/var/data`; `DATABASE_URL` matches |
| Session errors | Lengthen `SESSION_SECRET` |
| No demo users | Render **Shell** → `npm run db:seed` (only on empty DB; full seed wipes data) |

## Not included

- Render **free** tier without a disk is **not** suitable for this SQLite setup.
- Use Docker on Render instead if you prefer: same image as local Docker with a disk mount at `/data` and `DATABASE_URL=file:/data/prod.db`.