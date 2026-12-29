#!/bin/sh
set -e
mkdir -p /data
cd /app
npx prisma migrate deploy
npx tsx prisma/seed.ts 2>/dev/null || true
exec npm start -- -p "${PORT:-3000}"