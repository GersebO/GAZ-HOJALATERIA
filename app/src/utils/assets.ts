import { config } from './config'

/** Las fotos llegan como /uploads/x.webp: se sirven desde el mismo origen que la API. */
export function assetUrl(url: string): string {
  return new URL(url, config.apiUrl).toString()
}
