#!/usr/bin/env bash
# Aplica las migraciones en un PostgreSQL desechable y prueba las funciones. Requiere Docker.
set -euo pipefail
cd "$(dirname "$0")/../.."
NAME=gaz-test-db
PORT=5498
docker rm -f $NAME >/dev/null 2>&1 || true
trap 'docker rm -f $NAME >/dev/null 2>&1' EXIT
docker run -d --name $NAME -e POSTGRES_USER=t -e POSTGRES_PASSWORD=t -e POSTGRES_DB=t -p 127.0.0.1:$PORT:5432 postgres:18-alpine >/dev/null
for _ in $(seq 60); do docker exec $NAME pg_isready -h 127.0.0.1 -U t >/dev/null 2>&1 && break; read -rt 1 <> <(:) || true; done
node_modules/.bin/dbmate --url "postgres://t:t@127.0.0.1:$PORT/t?sslmode=disable" --migrations-dir ./migrations --no-dump-schema up
docker exec -i $NAME psql -q -v ON_ERROR_STOP=1 -U t -d t < tests/db/functions.sql
echo "Funciones de la base: OK"
