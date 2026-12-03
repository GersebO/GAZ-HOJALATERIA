#!/usr/bin/env bash
# Respaldo diario de la base y las fotos de GAZ. Guarda 14 días en ~/backups/gaz.
# Uso: bash deploy/backup.sh · Programarlo: bash deploy/backup.sh --install
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
DEST="${GAZ_BACKUP_DIR:-$HOME/backups/gaz}"

if [ "${1:-}" = "--install" ]; then
  LINE="45 3 * * * /usr/bin/env bash $ROOT/deploy/backup.sh >> $HOME/backups/gaz.log 2>&1"
  mkdir -p "$HOME/backups"
  { crontab -l 2>/dev/null | grep -vF "$ROOT/deploy/backup.sh" || true; echo "$LINE"; } | crontab -
  echo "Programado: $LINE"
  exit 0
fi

umask 077   # contiene datos personales
mkdir -p "$DEST"
TS="$(date +%F_%H%M)"
# Se escribe en un archivo temporal: un respaldo a medias nunca queda como válido
docker compose --env-file api/.env exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB"' | gzip > "$DEST/db-$TS.sql.gz.tmp"
mv "$DEST/db-$TS.sql.gz.tmp" "$DEST/db-$TS.sql.gz"
tar -czf "$DEST/uploads-$TS.tar.gz.tmp" -C api uploads
mv "$DEST/uploads-$TS.tar.gz.tmp" "$DEST/uploads-$TS.tar.gz"
find "$DEST" -maxdepth 1 -type f \( -name 'db-*.sql.gz*' -o -name 'uploads-*.tar.gz*' \) -mtime +14 -delete
echo "$(date -Is) respaldo $TS listo en $DEST"
