import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import config from "./config";

export const UPLOADS_URL = "/uploads";

/** Guarda el archivo con un nombre generado (nunca el del usuario) y retorna su URL pública. */
export async function saveImage(content: Buffer): Promise<string> {
  const name = `${randomUUID()}.webp`;
  await mkdir(config.uploadsDir, { recursive: true });
  await writeFile(path.join(config.uploadsDir, name), content);
  return `${UPLOADS_URL}/${name}`;
}

export async function deleteImage(url: string): Promise<void> {
  await unlink(path.join(config.uploadsDir, path.basename(url))).catch(() => undefined);
}
