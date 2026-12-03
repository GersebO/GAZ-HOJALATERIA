import sharp from "sharp";
import { ValidationError } from "./errors";

const ALLOWED = ["jpeg", "png", "webp"];
export const MAX_WEBP_BYTES = 200 * 1024;

/**
 * Valida la foto por su contenido (no por la extensión) y la convierte a WebP bajo 200 KB,
 * bajando calidad y ancho hasta lograrlo.
 */
export async function toWebp(input: Buffer): Promise<Buffer> {
  try {
    const { format } = await sharp(input).metadata();
    if (!format || !ALLOWED.includes(format)) {
      throw new ValidationError("La foto debe ser JPG, PNG o WebP");
    }
    for (const width of [1600, 1200, 900, 600]) {
      for (const quality of [80, 65, 50]) {
        const output = await sharp(input)
          .rotate() // respeta la orientación de la cámara y elimina metadatos (incluida la ubicación)
          .resize({ width, withoutEnlargement: true })
          .webp({ quality })
          .toBuffer();
        if (output.length <= MAX_WEBP_BYTES) return output;
      }
    }
  } catch (err) {
    if (err instanceof ValidationError) throw err;
    throw new ValidationError("No se pudo leer la foto: el archivo está dañado o no es una imagen");
  }
  throw new ValidationError("No se pudo reducir la foto a menos de 200 KB");
}
