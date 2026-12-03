# Informe — GAZ-001 — Landing, API y panel de GAZ Hojalatería

Estado final: LISTA PARA REVISIÓN
Rama: `feature/GAZ-001-landing`
Plan: `docs/tareas/GAZ-001/plan.md` (versión 1, aprobado 2026-12-02)

## Resumen
Landing fiel al prototipo, formulario que guarda cada solicitud, galería editable, panel de administración,
API y base de datos. Corre en este equipo bajo PM2 (`gaz-api` 4020, `gaz-front` 4021, base en 5434), con
respaldo diario programado. Falta publicar el dominio (nginx y Cloudflare) y configurar el correo.

## Criterios de aceptación
| ID | Resultado | Evidencia |
|---|---|---|
| CA-1 | ⚠️ Parcial: guardado ✅, correo real pendiente de SMTP | tests de `lead`, `yarn test:db`, E2E con servidor SMTP de prueba |
| CA-2 | ✅ | `LeadSection.test.tsx`, test del store, E2E |
| CA-3 | ✅ | `routes/lead.test.ts`, `LeadSection.test.tsx`, E2E |
| CA-4 | ✅ | `whatsapp.test.ts`, E2E |
| CA-5 | ✅ | `routes/lead.test.ts`, E2E |
| CA-6 | ✅ | E2E a 360 px |

## Commits
`git log main..HEAD`: base, db, api, front, despliegue, pruebas (2), correcciones de revisión e informe.

## Verificación ejecutada
| Comando | Proyecto | Resultado |
|---|---|---|
| `node scripts/check-standards.mjs` | raíz | 0 errores, 1 aviso (FE009) |
| `yarn typecheck` / `yarn test:coverage` | api | OK · 55 pasan · 87 % líneas, 79 % ramas |
| `yarn test:db` | api | OK (base desechable) |
| `yarn typecheck` / `lint` / `test:unit` | app | OK · 29 pasan |
| `yarn build-storybook` / `test:storybook` | app | OK · 44 pasan |
| `e2e/landing.e2e.mjs` | entorno de prueba aislado (API compilada, front en modo dev) | 28 OK |
| Comprobación en el servidor | PM2 | salud, front 200, teléfono inválido 400, sin sesión 401, solicitud real guardada y luego borrada |

## Revisión independiente
- Primera: **CAMBIOS REQUERIDOS** (0 críticos, 5 importantes): fotos que reaparecían al recrear un trabajo,
  falta de prueba de `fieldErrors`, pruebas débiles de CA-1 y CA-2, sistema de diseño incompleto. Corregidos.
- Segunda: **APROBADO**, sin críticos ni importantes. No ejecutó `test:db` ni el E2E (sí se ejecutaron aquí).
- Menores sin corregir: `test:db` fuera de `quality-gate.json` y CI; sin prueba de `event_register` con trabajo
  eliminado ni de la reserva de correos de a una; faltan historias `Mobile`; fixtures usados solo en parte;
  algunos `play` verifican poco; sin purga automática a 12 meses; aviso FE009 en `project-detail.tsx`.

## Desviaciones del plan
Las anotadas en `plan.md`: `app.users`, medición de aperturas de trabajos, quitar trabajos, migración 007.
El estándar se aplicó desde una sesión abierta en la carpeta superior: el análisis se hizo con un agente de
exploración y la revisión con un agente genérico que siguió `.claude/agents/revisor.md`.

## Pruebas existentes modificadas
Solo pruebas copiadas de Luvij como base, antes de su primer commit en este repositorio (adaptadas o reemplazadas).

## Pendientes y riesgos para quien integra
- `yarn --cwd api create-admin`, `sudo bash deploy/setup-nginx.sh gaz.gormeno.com`, ruta en Cloudflare.
- SMTP sin configurar: no llegan avisos; revisar el panel.
- El respaldo queda en el mismo disco: copiarlo fuera del equipo.
- El servidor ya tiene aplicadas las migraciones 001–007 y ejecuta esta rama desde esta carpeta.

## Decisiones que necesita tomar el usuario
- Fotos y materiales reales, comunas, horario, plazo de respuesta, URL de Facebook.
- Plazo de conservación de datos (propuesto 12 meses) y revisión legal del aviso.
