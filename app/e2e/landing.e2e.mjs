// Recorrido real en navegador (CA-1 a CA-6). CREA Y ELIMINA DATOS: usar solo con una base de prueba.
// Requiere API y front corriendo y un administrador creado:
//   E2E_EMAIL=… E2E_PASSWORD=… yarn test:e2e [urlFront] [urlApi]
import { createRequire } from 'node:module'
import { chromium } from 'playwright'

const { E2E_EMAIL, E2E_PASSWORD, E2E_SHOTS } = process.env
if (!E2E_EMAIL || !E2E_PASSWORD) throw new Error('Defina E2E_EMAIL y E2E_PASSWORD')
const B = process.argv[2] ?? 'http://localhost:4521'
const API = process.argv[3] ?? 'http://localhost:4520'
let failures = 0
const ok = (n, c, x = '') => { if (!c) failures++; console.log(c ? 'OK  ' : 'FALLA', n, c ? '' : x) }
for (const u of [B, API + '/health']) for (let i = 0; i < 120; i++) { try { await fetch(u); break } catch { await new Promise((r) => setTimeout(r, 500)) } }

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true })
const page = await ctx.newPage()
page.setDefaultTimeout(30_000)
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
await page.goto(B)
await page.getByRole('heading', { name: /Nuestros\s+Trabajos/ }).waitFor()
await page.waitForLoadState('networkidle')

// En emulación móvil window.innerWidth crece con el contenido: se compara contra el ancho del dispositivo
const overflow = async () => (await page.evaluate(() => document.documentElement.scrollWidth)) - page.viewportSize().width
ok('CA-6 sin scroll horizontal a 360 px', (await overflow()) <= 0, await overflow())
if (E2E_SHOTS) await page.screenshot({ path: `${E2E_SHOTS}/landing-360.png`, fullPage: true })

// CA-4: cada botón apunta al número correcto y lleva su mensaje
const wa = async (name, locator, expected) => {
  const url = new URL(await locator.getAttribute('href'))
  ok('CA-4 ' + name, url.origin + url.pathname === 'https://wa.me/56982782490' && url.searchParams.get('text') === expected && (await locator.getAttribute('target')) === '_blank', url.href)
}
const GENERIC = 'Hola, me gustaría cotizar un proyecto'
await wa('portada', page.getByRole('link', { name: 'Cotiza por WhatsApp' }), GENERIC)
await wa('flotante', page.getByRole('link', { name: 'Cotizar por WhatsApp' }).last(), GENERIC)
for (const s of ['Ductos y Canaletas', 'Campanas y Parrillas', 'Forros y Coronaciones', 'Gabinetes y Lucarnas']) {
  await wa(s, page.getByRole('link', { name: `Cotizar ${s} por WhatsApp` }), `Hola, me gustaría cotizar ${s}`)
}

// Carrusel: teclado, filtro y detalle
const region = page.getByRole('region', { name: /Trabajos/ })
await region.focus()
await page.keyboard.press('ArrowRight')
ok('carrusel avanza con teclado', await page.getByText('3 / 4').isVisible())
await page.getByRole('button', { name: 'Campanas y Parrillas', exact: true }).click()
ok('carrusel filtra por servicio', await page.getByText('1 / 1').isVisible())
await page.getByRole('button', { name: 'Ver detalle de Campana para quincho' }).click()
const dialog = page.getByRole('dialog')
await wa('detalle', dialog.getByRole('link', { name: 'Cotizar algo similar' }), 'Hola, vi el trabajo "Campana para quincho" en la web y quiero cotizar algo similar')
await page.keyboard.press('Escape')
await dialog.waitFor({ state: 'detached' })
ok('detalle cierra con Escape', true)

// CA-3: teléfono inválido
const name = `Prueba E2E ${Date.now()}`
const send = page.getByRole('button', { name: 'Enviar solicitud' })
await page.getByLabel('Nombre completo *').fill(name)
await page.getByLabel('Teléfono / WhatsApp *').fill('1234')
await send.click()
ok('CA-3 error en el campo teléfono', await page.getByText('Escribe un celular chileno, ej: +56 9 1234 5678.').isVisible())

// CA-2: API caída
await page.getByLabel('Teléfono / WhatsApp *').fill('9 1234 5678')
await page.getByLabel('Detalles de tu proyecto').fill('12 metros de canaleta')
await page.route(API + '/api/v1/leads/create', (r) => r.abort())
await send.click()
await page.getByText('Tus datos siguen en el formulario').waitFor()
ok('CA-2 sin mensaje de éxito', (await page.getByText('Recibimos tu solicitud').count()) === 0)
ok('CA-2 conserva los datos', (await page.getByLabel('Nombre completo *').inputValue()) === name)
const fallback = new URL(await page.getByRole('link', { name: 'Enviar por WhatsApp' }).getAttribute('href'))
ok('CA-2 ofrece WhatsApp con los datos', fallback.searchParams.get('text').includes(name))
await page.unroute(API + '/api/v1/leads/create')

// CA-1: envío real
await send.click()
await page.getByText('Recibimos tu solicitud').waitFor()
ok('CA-1 solicitud confirmada por la API', (await page.getByLabel('Nombre completo *').inputValue()) === '')
ok('sin scroll horizontal tras enviar', (await overflow()) <= 0, await overflow())

// CA-5: panel
await page.goto(B + '/leads')
await page.waitForURL(/login/)
ok('CA-5 el panel exige sesión', true)
await page.getByLabel('Email').fill(E2E_EMAIL)
await page.getByLabel('Contraseña').fill(E2E_PASSWORD)
await page.getByRole('button', { name: 'Ingresar' }).click()
await page.getByRole('heading', { name, exact: true }).waitFor()
ok('CA-1 la solicitud aparece en el panel', true)
await page.getByLabel(`Estado de ${name}`).selectOption('contactado')
await page.getByLabel(`Nota sobre ${name}`).fill('Llamar mañana')
const card = page.locator('[data-slot=lead-card]', { hasText: name })
await card.getByRole('button', { name: 'Guardar' }).click()
await page.waitForLoadState('networkidle')
ok('guarda estado y nota', (await page.getByLabel(`Estado de ${name}`).inputValue()) === 'contactado')
await page.getByText('Correo enviado').first().waitFor({ timeout: 5000 }).then(() => ok('CA-1 correo marcado como enviado', true)).catch(() => ok('CA-1 correo marcado como enviado', false))
const mainOverflow = () => page.locator('main:visible').evaluate((el) => el.scrollWidth - el.clientWidth)
ok('panel sin scroll horizontal', (await mainOverflow()) <= 0, await mainOverflow())
if (E2E_SHOTS) await page.screenshot({ path: `${E2E_SHOTS}/leads-360.png` })
page.once('dialog', (d) => d.accept())
await card.getByRole('button', { name: 'Eliminar datos' }).click()
await page.getByRole('heading', { name, exact: true }).waitFor({ state: 'detached' })
ok('elimina los datos', true)

// Galería desde el panel: crear, foto, ver en la web y quitar
await page.getByRole('link', { name: 'Trabajos' }).click()
await page.getByRole('button', { name: 'Nuevo trabajo' }).click()
const title = `Trabajo E2E ${Date.now()}`
await page.getByLabel('Título').fill(title)
await page.getByLabel('Material').fill('Zincalum')
await page.getByRole('button', { name: 'Guardar' }).click()
const sharp = createRequire(new URL('../../api/package.json', import.meta.url))('sharp')
const buffer = await sharp({ create: { width: 900, height: 600, channels: 3, background: '#ff6b00' } }).jpeg().toBuffer()
await page.getByLabel('Agregar foto').setInputFiles({ name: 'a.jpg', mimeType: 'image/jpeg', buffer })
await page.getByRole('button', { name: 'Quitar', exact: true }).waitFor()
ok('crea trabajo y sube foto', true)
await page.goto(B)
await page.getByRole('button', { name: `Ver detalle de ${title}` }).or(page.getByRole('button', { name: `Ir a ${title}` })).waitFor()
await page.waitForLoadState('networkidle')
ok('el trabajo nuevo se ve en la web con su foto', await page.evaluate(() => [...document.images].some((i) => i.src.includes('/uploads/'))))
await page.goto(B + '/projects')
page.once('dialog', (d) => d.accept())
await page.getByRole('button', { name: `Quitar ${title}` }).click()
await page.getByRole('button', { name: `Quitar ${title}` }).waitFor({ state: 'detached' })
ok('quita el trabajo', true)

await page.goto(B + '/privacidad')
ok('aviso de privacidad', await page.getByRole('heading', { name: 'Aviso de privacidad' }).isVisible())
ok('sin errores de JavaScript', errors.length === 0, errors.join(' | '))
await browser.close()
console.log(failures ? `${failures} fallas` : 'Todo OK')
process.exit(failures ? 1 : 0)
