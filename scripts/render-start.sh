#!/usr/bin/env bash
set -euo pipefail

# Render mounts the persistent disk at runtime only — run migrations on start.
DATA_DIR="${RENDER_DISK_PATH:-/var/data}"
mkdir -p "$DATA_DIR"

export DATABASE_URL="${DATABASE_URL:-file:${DATA_DIR}/prod.db}"

echo "Running Prisma migrations (${DATABASE_URL})..."
npx prisma migrate deploy

if npx tsx prisma/seed-if-empty.ts; then
  echo "Demo users ready (seed-if-empty)."
fi

echo "Starting Next.js on port ${PORT:-3000}..."
exec npm start