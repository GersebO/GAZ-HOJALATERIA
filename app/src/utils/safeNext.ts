const FALLBACK = '/leads'
const BASE = 'http://internal.invalid'

/** Solo rutas internas: evita redirecciones abiertas (?next=https://…, //…, /\\…). */
export function safeNext(next: string | null): string {
  // Barras invertidas y caracteres de control: el navegador los reinterpreta como "//"
  if (!next || !next.startsWith('/') || /[\\\u0000-\u001f]/.test(next)) return FALLBACK
  const url = new URL(next, BASE)
  return url.origin === BASE && !url.pathname.startsWith('//') ? url.pathname + url.search + url.hash : FALLBACK
}
