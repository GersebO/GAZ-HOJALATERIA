//
// Next.js solo reemplaza en el bundle del navegador los accesos LITERALES
// (process.env.NEXT_PUBLIC_API_URL), por eso cada variable se lee así.
function requireValue(key: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Variable de entorno requerida no encontrada: ${key}`)
  }
  return value
}

export const config = {
  apiUrl: requireValue('NEXT_PUBLIC_API_URL', process.env.NEXT_PUBLIC_API_URL),
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:4021',
} as const
