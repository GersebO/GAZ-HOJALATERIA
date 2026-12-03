#!/usr/bin/env bash
# Genera api/.env y app/.env.production con secretos aleatorios. No sobrescribe archivos existentes.
# Uso: bash deploy/setup-env.sh [dominio]
set -euo pipefail
cd "$(dirname "$0")/.."
DOMAIN="${1:-gaz.gormeno.com}"
secret() { node -e "process.stdout.write(require('crypto').randomBytes($1).toString('hex'))"; }
umask 077

if [ -e api/.env ]; then
  echo "api/.env ya existe: se conserva."
else
  DB_PASSWORD="$(secret 24)"
  cat > api/.env <<ENV
NODE_ENV=production
API_NAME=gaz-api
API_HOST=127.0.0.1
API_PORT=4020
API_VERSION=v1
UPLOADS_DIR=uploads
LOG_LEVEL=info

DB_HOST=127.0.0.1
DB_PORT=5434
DB_NAME=gaz
DB_USER=gaz
DB_PASSWORD=$DB_PASSWORD
DB_POOL_MAX=10
DB_SSL=false
DATABASE_URL=postgres://gaz:$DB_PASSWORD@127.0.0.1:5434/gaz?sslmode=disable

JWT_ACCESS_SECRET=$(secret 64)
JWT_REFRESH_SECRET=$(secret 64)
JWT_ACCESS_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d
JWT_ISSUER=gaz-api

CORS_ALLOWED_ORIGINS=https://$DOMAIN
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=600

# Correo de cotizaciones: completa estas variables y ejecuta "pm2 restart gaz-api"
# (con Gmail: SMTP_HOST=smtp.gmail.com, puerto 587 y una clave de aplicación)
CORREO_DESTINO=
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
ENV
  echo "Creado api/.env"
fi

if [ -e app/.env.production ]; then
  echo "app/.env.production ya existe: se conserva."
else
  printf 'NEXT_PUBLIC_API_URL=https://%s/api/v1\nNEXT_PUBLIC_SITE_URL=https://%s\n' "$DOMAIN" "$DOMAIN" > app/.env.production
  echo "Creado app/.env.production ($DOMAIN)"
fi
