// src/middlewares/requestLogger.ts
import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import logger from "../utils/logger";

export function requestLogger(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  // Generar o reutilizar un Request ID para trazabilidad entre servicios
  const requestId =
    (req.headers["x-request-id"] as string) || crypto.randomUUID();
  req.headers["x-request-id"] = requestId;
  res.setHeader("X-Request-ID", requestId);

  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    const logData = {
      requestId,
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      // Sin IP ni user-agent: el aviso de privacidad promete no identificar a las visitas
    };

    if (res.statusCode >= 400) {
      logger.warn(logData, "Request completado con error");
    } else {
      logger.info(logData, "Request completado");
    }
  });

  next();
}
