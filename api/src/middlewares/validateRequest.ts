// src/middlewares/validateRequest.ts
import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";

type RequestLocation = "body" | "params" | "query";

export function validateRequest(
  schema: ZodSchema,
  location: RequestLocation = "body",
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // schema.parse lanza ZodError si los datos son inválidos.
      // También transforma: trim(), toLowerCase(), strip de campos desconocidos.
      const parsed = schema.parse(req[location]);
      // Reemplazar con los datos validados y transformados. En Express 5, req.query es un
      // getter de solo lectura: defineProperty funciona igual para body, params y query.
      Object.defineProperty(req, location, { value: parsed, writable: true, configurable: true });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        // error: string (contrato ApiResponse) + details: error de cada campo
        res.status(400).json({
          success: false,
          data: null,
          error: "Datos de entrada inválidos",
          details: error.issues.map((e) => ({   // `issues` existe en Zod 3 y 4 (`errors` se eliminó en Zod 4)
            field: e.path.join("."),
            message: e.message,
          })),
        });
        return;
      }
      next(error);
    }
  };
}
