#!/usr/bin/env bash
# Instala el sitio en nginx como archivo aparte. Uso: sudo bash deploy/setup-nginx.sh [dominio]
set -euo pipefail
cd "$(dirname "$0")"
DOMAIN="${1:-gaz.gormeno.com}"
[[ "$DOMAIN" =~ ^[a-z0-9.-]+$ ]] || { echo "Dominio inválido"; exit 1; }
[ "$(id -u)" = 0 ] || { echo "Ejecuta con sudo"; exit 1; }
F=/etc/nginx/sites-available/gaz
L=/etc/nginx/sites-enabled/gaz

[ -f "$F" ] && cp "$F" "$F.bak"
sed "s/__DOMAIN__/$DOMAIN/" nginx-gaz.conf > "$F"
ln -sfn "$F" "$L"
if ! nginx -t; then
  if [ -f "$F.bak" ]; then cp "$F.bak" "$F"; else rm -f "$L" "$F"; fi
  echo "Configuración rechazada: se deshizo el cambio."
  exit 1
fi
systemctl reload nginx
curl -s -o /dev/null -w "http://$DOMAIN (local): %{http_code}\n" -H "Host: $DOMAIN" http://127.0.0.1/
echo "Ahora crea en Cloudflare la ruta $DOMAIN → http://localhost:80"
