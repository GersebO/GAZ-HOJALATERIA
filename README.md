# GAZ Hojalatería

Landing que recibe cotizaciones (formulario y WhatsApp), API y panel de administración. Sigue el estándar de `Agentes-Skills-work` (ver `AGENTS.md`).

| Carpeta | Qué es | Puerto |
|---|---|---|
| `app/` | Next.js: landing en `/`, panel en `/login` | 4021 |
| `api/` | Express + TypeScript bajo `/api/v1` | 4020 |
| `api/migrations/` | PostgreSQL (schema `app`) | 5434 |
| `deploy/` | PM2, nginx y respaldo | |

## Publicar en el servidor
```bash
bash deploy/setup-env.sh gaz.gormeno.com   # genera los .env (una vez)
bash deploy/deploy.sh                      # base de datos, build y PM2
yarn --cwd api create-admin                # tu usuario del panel (una vez)
sudo bash deploy/setup-nginx.sh gaz.gormeno.com
bash deploy/backup.sh --install            # respaldo diario (una vez)
```
Luego, en Cloudflare: `gaz.gormeno.com` → `http://localhost:80`.

Para actualizar tras cambios: `bash deploy/deploy.sh`.

## Activar el correo de cotizaciones
En `api/.env` completa `CORREO_DESTINO`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` y `SMTP_PASS`
(con Gmail: `smtp.gmail.com`, `587` y una clave de aplicación) y ejecuta `pm2 restart gaz-api`.
Mientras estén vacías, las solicitudes se guardan y se ven en el panel; al configurarlas se envían las pendientes.
Si un envío falla se reintenta solo, con espera creciente (hasta cada 6 horas).

## Desarrollo
Copia `api/.env.example` → `api/.env` y `app/.env.example` → `app/.env.local`, levanta la base con
`docker compose --env-file api/.env up -d --wait`, y en cada carpeta `yarn install` y `yarn dev`
(en `api/`, antes `yarn db:migrate`).

## Verificación
`node scripts/check-standards.mjs` · en `api/`: `yarn typecheck && yarn test && yarn test:db` (necesita Docker) · en `app/`: `yarn typecheck && yarn lint && yarn test && yarn build-storybook`
(las historias necesitan `npx playwright install chromium`).
`yarn test:e2e` crea y elimina datos: usarlo solo contra una base de prueba.

## Respaldo
`deploy/backup.sh` guarda la base y las fotos en `~/backups/gaz` (14 días). Es el mismo disco: copia esos
archivos también fuera del equipo.
