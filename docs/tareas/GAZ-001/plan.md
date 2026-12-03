# GAZ-001: Landing, API y panel de GAZ Hojalatería

Estado: APROBADO · 2026-12-02 · versión 1
Documentos de entrada: `especificacion_gaz_hojalateria.md`, `gaz_hoja.html`

## Contexto
En `/home/vboxuser/apps/GAZ-HOJALATERIA` solo hay `especificacion_gaz_hojalateria.md` y el prototipo `gaz_hoja.html`. El formulario del prototipo solo abre WhatsApp: no guarda ni notifica. Se construye el sistema completo con el estándar de `Agentes-Skills-work` y se deja publicado en este servidor, usando `/home/vboxuser/apps/Opticas-Luvij-Centro-Vision` como plantilla (mismo estándar, ya publicado).

## Decisiones confirmadas
- Subdominio: **gaz.gormeno.com** (mismo origen: `/api/` y `/uploads/` a la API, `/` al front).
- Correo: aún no hay SMTP. Las solicitudes se guardan y se ven en el panel; el envío queda construido y pendiente.
- Publicación: autorizado levantar base, migrar, compilar y arrancar PM2 en este equipo. Commits locales, **sin push**. Los pasos con `sudo` y Cloudflare los hace el usuario.

## Arquitectura
| Parte | Detalle |
|---|---|
| `app/` | Next.js 16, Tailwind v4, shadcn/ui, Zustand, Axios, Storybook. PM2 `gaz-front`, puerto **4021** |
| `api/` | Node + Express 5, TypeScript, Zod, `pg`, `/api/v1`. PM2 `gaz-api`, puerto **4020** |
| Base | `postgres:18-alpine` en Docker, `127.0.0.1:5434`, proyecto `gaz` |
| `deploy/` | `setup-env.sh`, `deploy.sh`, `ecosystem.config.cjs`, `nginx-gaz.conf`, `setup-nginx.sh`, `backup.sh` |

Los puertos 4020, 4021 y 5434 estaban libres al revisar.

## Especificación vs. estándar (gana el estándar, como en Luvij)
| Especificación | Implementación |
|---|---|
| `POST /leads` | `POST /leads/create` (público, límite de frecuencia, 201) |
| `GET /projects`, `/projects/{slug}` | `/projects/getAll`, `/projects/getBySlug/:slug` |
| `POST /auth/login` | igual, más `refresh`, `logout`, `me` |
| `GET /admin/leads`, `PATCH`, `DELETE` | `/leads/getAll` (filtros y paginación), `/leads/updateStatus/:id`, `/leads/remove/:id` (solo admin) |
| `POST/PUT /admin/projects` | `/projects/upsert`, `/projects/getAllAdmin`, subida y borrado de fotos (solo admin) |
| Campos `nombre`, `telefono`, `servicio`, `mensaje` | `name`, `phone`, `service`, `message` (`website` se mantiene); textos visibles en español |
| Error `{error:{...}}` | `{success,data,error,requestId}` con `details` por campo |
| `admin_users`, tablas en plural | `app.user`, `app.lead`, `app.project`, `app.project_image`, `app.event` |
| Eliminar datos a solicitud (RF-A07) | `remove` **borra los datos personales** de forma irreversible y marca la fila como eliminada |

Estas excepciones quedan anotadas en `AGENTS.md`.

## Fases

### 0. Instalar el estándar
- Copiar `.claude/`, `AGENTS.md`, `CLAUDE.md`, `.github/`, `docs/`, `scripts/` desde `Agentes-Skills-work` (sin pisar `README.md`). `.gitignore` con `.env`, `.claude/.state/`, `.claude/settings.local.json`, `node_modules`, `uploads`.
- Completar el mapa del proyecto en `AGENTS.md` y agregar a `.claude/quality-gate.json` los typecheck, lint y tests de `api/` y `app/` (antes de que los hooks lo protejan; si ya lo protegen, lo pega el usuario).
- Seguir la skill `desarrollar-tarea`: copiar este plan a `docs/tareas/GAZ-001/plan.md` como aprobado, rama `feature/GAZ-001-landing`, primer commit con estándar, especificación y prototipo.

### 1. Base de datos (`api/migrations/`)
- `001` esquema, `002` usuarios y tokens, `003` leads, `004` proyectos y fotos, `005` eventos, `006` semilla con los 4 trabajos del prototipo (sin fotos).
- Funciones jsonb según `crear-entidad-db`. `lead` incluye estado (`nuevo|contactado|cotizado|ganado|perdido`), nota y control de notificación (estado, intentos, próximo intento).

### 2. API
- Reutilizar desde Luvij `api/src/`: `middlewares/*`, `utils/*`, `services/auth.ts` y su router/controller/model, `scripts/createAdmin.ts`, módulo `event`, subida de imágenes (`middlewares/uploadImage.ts`, `utils/image.ts`, `utils/storage.ts`).
- `leads/create`: validación 2–80 y 1.000 caracteres, teléfono chileno normalizado a `+569XXXXXXXX` (solo móviles, como pide la especificación; el prototipo aceptaba fijos), honeypot `website` descartado en silencio, límite por IP.
- Notificación: `nodemailer`. Primero se guarda, luego se envía; un proceso interno reintenta los pendientes. Sin SMTP configurado no consume intentos. El correo lleva nombre, teléfono, enlace WhatsApp, servicio, fecha y detalles.
- `.env`: `CORREO_DESTINO`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` vacíos.
- Tests primero (Vitest + supertest, SMTP simulado).

### 3. Front
- Landing `/` fiel a `gaz_hoja.html` (colores, portada, 4 servicios, carrusel 3D con arrastre, flechas, teclado y filtro, detalle con Escape, formulario, footer, botón flotante), RF-F01 a F12.
- Formulario: botón deshabilitado al enviar; éxito solo si la API confirma; si falla conserva los datos y ofrece WhatsApp con ellos; error bajo cada campo.
- Mejoras: fuentes con `next/font`, sin CDN, `aria-label` en redes, metadatos, `robots`, datos estructurados del negocio, aviso de privacidad en `/privacidad` junto al formulario. Sin enlace a Facebook mientras no haya URL.
- Medición (F12): contador propio de clics a WhatsApp y envíos, sin datos personales.
- Panel: `/login`, `/leads` (filtros, estado, nota, eliminar), `/projects` (crear, editar, ocultar, fotos), resumen de métricas. Reemplaza el modo `#editar` del prototipo.
- Componentes `ui` en atomic design con stories, adaptando los de Luvij (`app/src/components/ui/`, `layout/AuthGuard.tsx`, `utils/whatsapp.ts`, stores de auth y event).

### 4. Despliegue
- Adaptar `deploy/` de Luvij y su `docker-compose.yml` (nombres `gaz`, puertos y dominio).
- Yo ejecuto: `bash deploy/setup-env.sh gaz.gormeno.com` y `bash deploy/deploy.sh` (solo toca procesos `gaz-*`).
- `deploy/backup.sh`: respaldo diario de la base y `uploads/`, 14 días de retención, agregado a mi crontab de usuario (el `backup-db.sh` actual no cubre esta base). Es una copia en el mismo disco; conviene sacar otra fuera del equipo.

### 5. Revisión y cierre
- Subagente `revisor`, una ronda de correcciones, `docs/tareas/GAZ-001/informe.md`, `README.md` con operación.

## Lo que haces tú (al final)
1. `yarn --cwd api create-admin` (tu usuario y clave del panel).
2. `sudo bash deploy/setup-nginx.sh gaz.gormeno.com`
3. Cloudflare Tunnel: ruta `gaz.gormeno.com` → `http://localhost:80`
4. `git push -u origin feature/GAZ-001-landing` y el PR.
5. Cuando tengas correo: completar las 5 variables en `api/.env` (con Gmail: clave de aplicación) y `pm2 restart gaz-api`; se envían los pendientes.

## Verificación
- `node scripts/check-standards.mjs` sin errores; en `api/` `yarn typecheck && yarn test`; en `app/` `yarn typecheck && yarn lint && yarn test && yarn build-storybook`.
- En el servidor: `curl` a `/health` y al front; crear una solicitud real y verla en la base; honeypot, teléfono inválido (400 con campo), límite (429), panel sin sesión (401).
- E2E en navegador (adaptando `app/e2e/landing.e2e.mjs` de Luvij): envío OK, API caída conserva datos, enlaces de WhatsApp con número y mensaje, 360 px sin scroll horizontal, carrusel con teclado.
- Tras tus pasos: probar `https://gaz.gormeno.com`.

## Pendientes que no bloquean la publicación
- **La notificación por correo (primer criterio de aceptación) queda sin cumplir hasta configurar SMTP.** Mientras, revisa el panel.
- Fotos reales y materiales (se muestra "Foto pendiente"; se suben desde el panel).
- Cobertura, horario, plazo de respuesta y URL de Facebook: no se inventan, se omiten.
- Retención de datos: el aviso dirá 12 meses como propuesta; confirmar y revisar con un abogado, incluida la fecha de vigencia de la Ley 21.719 que cita la especificación.

## Criterios de aceptación
| ID | Criterio | Prueba |
|---|---|---|
| CA-1 | Una solicitud enviada queda guardada y llega la notificación (pendiente de SMTP real) | `api/tests/unit/services/lead.test.ts`, prueba en servidor |
| CA-2 | Si la API falla no hay mensaje de éxito y los datos siguen en el formulario | test del store y E2E |
| CA-3 | Un teléfono inválido muestra el error en su campo | `api/tests/integration/routes/lead.test.ts`, E2E |
| CA-4 | Cada botón de WhatsApp abre el número y mensaje correctos | `app/tests/unit/utils/whatsapp.test.ts`, E2E |
| CA-5 | El panel exige iniciar sesión | `api/tests/integration/routes/lead.test.ts`, E2E |
| CA-6 | Sin desplazamiento horizontal en celular (360 px) | E2E |

## Desviaciones aprobadas durante la implementación
- (ninguna que requiera aprobación). Tabla `app.users` en vez de `app.user` (palabra reservada). Se mide además la apertura de trabajos (`detail_open`), sin datos personales. Tras la revisión: migración `007_project_cleanup` (la 004 ya estaba aplicada en este servidor). Nota: el panel permite quitar un trabajo (`/projects/remove/:id`), como el botón "Quitar" del prototipo.
