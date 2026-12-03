# GAZ Hojalatería: especificación de la landing

Fecha: 2 de diciembre de 2026

## 1. Objetivo y alcance

Conseguir solicitudes de cotización por dos vías: WhatsApp (+56 9 8278 2490) y un formulario que guarde y notifique cada contacto.

| Incluye | No incluye |
| --- | --- |
| Portada, servicios, galería de trabajos con detalle | Precios en línea y pagos |
| Botones a WhatsApp con mensaje escrito | Bot o WhatsApp Business API |
| Formulario conectado a una API | CRM completo |
| Panel simple para ver y gestionar solicitudes | Carga de planos o archivos (posible mejora) |

La galería con detalle queda incluida: el HTML original solo mostraba íconos.

## 2. Estado actual del HTML

| Hallazgo | Efecto | Acción |
| --- | --- | --- |
| El formulario simula el envío y borra los datos | Se pierden las solicitudes | Conectar a la API (urgente) |
| El enlace de Facebook es `#` | No lleva a nada | Poner la URL o quitarlo |
| No hay fotos de trabajos | Cuesta mostrar la calidad | Agregar galería |
| Tailwind se carga por CDN | No recomendado para producción | Compilar el CSS |
| "Tus datos están seguros" sin aviso de privacidad | Promesa sin respaldo visible | Publicar aviso |
| Íconos de redes sin texto accesible | Un lector de pantalla no los identifica | Agregar `aria-label` |

## 3. Plan de trabajo

Las duraciones son estimaciones para una persona.

| Fase | Tareas | Duración |
| --- | --- | --- |
| 0. Urgente | Si la página está publicada, reemplazar el formulario simulado por el envío a WhatsApp | Menos de 1 día |
| 1. Contenido | Fotos de trabajos, cobertura, horario, correo de destino | 2–3 días |
| 2. Front | Galería, detalle, validaciones, versión celular | 3–5 días |
| 3. API y panel | Base de datos, endpoints, notificación, login | 1–2 semanas |
| 4. Publicación | Dominio, HTTPS, analítica, pruebas | 1–2 días |

## 4. Requerimiento funcional: front

| ID | Función | Comportamiento esperado | Prioridad |
| --- | --- | --- | --- |
| RF-F01 | Encabezado | Fijo, con marca y botón "Cotizar ahora" que baja al formulario | Alta |
| RF-F02 | Portada | Título, texto, botón WhatsApp y botón "Ver Servicios" | Alta |
| RF-F03 | Servicios | Cuatro tarjetas: Ductos y Canaletas; Campanas y Parrillas; Forros y Coronaciones; Gabinetes y Lucarnas | Alta |
| RF-F04 | Cotizar por servicio | Cada tarjeta abre WhatsApp con el nombre del servicio | Media |
| RF-F05 | Carrusel de trabajos | Carrusel 3D con arrastre, flechas, teclado y filtro por servicio | Media |
| RF-F06 | Detalle de trabajo | Fotos, descripción, material y botón a WhatsApp; cierra con botón o Escape | Media |
| RF-F07 | Formulario | Campos y validaciones de la tabla siguiente | Alta |
| RF-F08 | Envío | Botón deshabilitado mientras envía, para evitar duplicados | Alta |
| RF-F09 | Resultado | Éxito solo si la API confirma; si falla, conserva los datos y ofrece WhatsApp | Alta |
| RF-F10 | Contacto y redes | Dirección (Avenida Central 316, El Bosque), teléfono e Instagram @hojalateriagaz | Alta |
| RF-F11 | WhatsApp flotante | Visible en celular | Media |
| RF-F12 | Medición | Clics a WhatsApp y envíos de formulario, sin datos personales | Media |

### Campos del formulario

| Campo | Nombre en API | Obligatorio | Validación |
| --- | --- | --- | --- |
| Nombre completo | `nombre` | Sí | 2 a 80 caracteres |
| Teléfono / WhatsApp | `telefono` | Sí | Formato chileno, se guarda como +569XXXXXXXX |
| Servicio de interés | `servicio` | No | `ductos-canaletas`, `campanas-parrillas`, `forros-coronaciones`, `gabinetes-lucarnas`, `general` |
| Detalles | `mensaje` | No | Máximo 1.000 caracteres |

### Mensajes de WhatsApp

| Origen | Mensaje |
| --- | --- |
| Portada | Hola, me gustaría cotizar un proyecto |
| Servicio | Hola, me gustaría cotizar {servicio} |
| Trabajo de galería | Hola, vi el trabajo "{titulo}" en la web y quiero cotizar algo similar |

## 5. Requerimiento funcional: API

REST con JSON bajo `/api/v1`.

| ID | Método y ruta | Función | Acceso |
| --- | --- | --- | --- |
| RF-A01 | POST /leads | Valida, guarda y notifica una solicitud | Público, con límite de frecuencia |
| RF-A02 | GET /projects | Lista trabajos de la galería | Público |
| RF-A03 | GET /projects/{slug} | Detalle de un trabajo | Público |
| RF-A04 | POST /auth/login | Inicio de sesión | Público, con límite de intentos |
| RF-A05 | GET /admin/leads | Lista con filtros por estado, servicio y fecha, paginada | Administrador |
| RF-A06 | PATCH /admin/leads/{id} | Cambia estado y agrega nota | Administrador |
| RF-A07 | DELETE /admin/leads/{id} | Elimina datos a solicitud de la persona | Administrador |
| RF-A08 | POST /admin/projects | Crea un trabajo con fotos | Administrador |
| RF-A09 | PUT /admin/projects/{id} | Edita u oculta un trabajo | Administrador |

### POST /leads

Solicitud:

```json
{
  "nombre": "Juan Pérez",
  "telefono": "+56912345678",
  "servicio": "ductos-canaletas",
  "mensaje": "Necesito 12 metros de canaleta en zincalum.",
  "website": ""
}
```

Respuesta `201`:

```json
{ "id": "a1b2c3", "estado": "nuevo", "creadoEn": "2026-12-02T22:56:00-03:00" }
```

### Reglas

- `website` es un campo trampa oculto: si llega con texto, se descarta como spam.
- La solicitud se guarda antes de notificar; si falla el correo, no se pierde y se reintenta.
- Estados: `nuevo`, `contactado`, `cotizado`, `ganado`, `perdido`.
- Errores: 400 datos inválidos, 401 sin sesión, 404 no existe, 429 demasiadas solicitudes, 500 error interno.
- Formato de error: `{ "error": { "code": "...", "message": "...", "field": "..." } }`.

Tablas: `leads`, `projects`, `project_images`, `admin_users`.

### Envío de la cotización por correo

| Variable en `.env` | Uso |
| --- | --- |
| `CORREO_DESTINO` | Correo que recibe las cotizaciones |
| `SMTP_HOST`, `SMTP_PORT` | Servidor de salida |
| `SMTP_USER`, `SMTP_PASS` | Cuenta que envía |

El correo lleva nombre, teléfono, enlace a WhatsApp, servicio, fecha y detalles.

### Estado de la entrega

La entrega actual es un solo `index.html`, sin servidor. El formulario abre WhatsApp con los datos escritos y la persona presiona enviar. El carrusel se edita abriendo el archivo con `#editar`, y se descarga una copia con las fotos incluidas.

**Pendiente de desarrollar:** toda la API de esta sección, incluido el envío de la cotización al correo definido en `.env`. Al construirla, el formulario debe usar POST /leads y mostrar éxito solo si la API confirma (RF-F08 y RF-F09).

## 6. Requisitos no funcionales

- Carga principal bajo 2,5 segundos en 4G.
- Uso correcto desde 360 px de ancho y con teclado.
- HTTPS, contraseñas con hash, validación en el servidor y respaldo diario de la base de datos.
- Aviso de privacidad junto al formulario. La Ley 21.719 de datos personales [rige desde el 15 de octubre de 2027](https://www.leydedatos.com/ley-21-855/); conviene dejarlo resuelto desde ya y revisarlo con un abogado.

## 7. Criterios de aceptación

- [ ] Una solicitud enviada queda guardada y llega la notificación.
- [ ] Si la API falla, no aparece el mensaje de éxito y los datos siguen en el formulario.
- [ ] Un teléfono inválido muestra el error en su campo.
- [ ] Cada botón de WhatsApp abre el número y mensaje correctos.
- [ ] El panel exige iniciar sesión.
- [ ] La página no tiene desplazamiento horizontal en celular.

## 8. Pendientes por confirmar

- [ ] ¿La página ya está publicada?
- [ ] Correo de destino y cuenta SMTP para configurar el `.env`.
- [ ] Fotos de trabajos reales.
- [ ] Comunas de cobertura, horario y plazo de respuesta prometido.
- [ ] URL de Facebook.
- [ ] Cuánto tiempo se conservan los datos de contacto.
