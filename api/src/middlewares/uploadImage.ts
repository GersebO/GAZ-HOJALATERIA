import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { ValidationError } from "../utils/errors";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const parser = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 5 },
}).single("image");

/** Recibe una foto en memoria (máx. 5 MB). El tipo real se valida por contenido en utils/image. */
export function uploadImage(req: Request, res: Response, next: NextFunction): void {
  parser(req, res, (err: unknown) => {
    if (!err) return next();
    const tooBig = err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE";
    next(new ValidationError(tooBig ? "La foto supera el máximo de 5 MB" : "No se pudo recibir la foto"));
  });
}
