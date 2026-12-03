#!/usr/bin/env bash
# Base de datos, migraciones, compilación y PM2. Solo toca los procesos gaz-*.
# Requiere haber corrido antes: bash deploy/setup-env.sh
set -euo pipefail
cd "$(dirname "$0")/.."
for f in api/.env app/.env.production; do
  [ -f "$f" ] || { echo "Falta $f: ejecuta primero bash deploy/setup-env.sh"; exit 1; }
done

echo "== Base de datos"
mkdir -p api/uploads
docker compose --env-file api/.env up -d --wait

echo "== API"
( cd api && yarn install --frozen-lockfile && yarn db:migrate && yarn build )

echo "== Front"
( cd app && yarn install --frozen-lockfile && yarn build )

echo "== PM2"
pm2 startOrReload deploy/ecosystem.config.cjs --update-env
pm2 save

echo "== Comprobación"
curl -fsS --retry 20 --retry-delay 1 --retry-connrefused http://127.0.0.1:4020/health; echo
curl -fsS --retry 20 --retry-delay 1 --retry-connrefused -o /dev/null -w "front: %{http_code}\n" http://127.0.0.1:4021/
echo "Listo. Falta (una sola vez): yarn --cwd api create-admin · sudo bash deploy/setup-nginx.sh"
