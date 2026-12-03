// src/middlewares/errorHandler.ts
import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/errors";
import logger from "../utils/logger";
import config from "../utils/config";

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  // Errores de Express (JSON mal formado, cuerpo demasiado grande, URL mal codificada): son del cliente
  const { type, status } = err as Error & { type?: string; status?: number };
  if (status && status >= 400 && status < 500) {
    logger.warn({ type, url: req.originalUrl, method: req.method }, "Cuerpo de la solicitud rechazado");
    res.status(status).json({
      success: false,
      data: null,
      error: status === 413 ? "La solicitud es demasiado grande" : "La solicitud no es válida",
    });
    return;
  }

  if (err instanceof AppError) {
    // Errores no operacionales (bugs, estados inconsistentes) → fatal
    if (!err.isOperational) {
      logger.fatal(
        {
          err,
          stack: err.stack,   // stack trace siempre en fatal
          url: req.originalUrl,
          method: req.method,
        },
        "Error no operacional — requiere atención inmediata",
      );
    } else {
      // Errores operacionales (NotFound, Unauthorized, etc.) → error sin stack en prod
      logger.error({
        err: err.message,
        statusCode: err.statusCode,
        url: req.originalUrl,
        method: req.method,
        // Stack trace solo en desarrollo: en producción infla los logs innecesariamente
        ...(config.isDev && { stack: err.stack }),
      });
    }

    res.status(err.statusCode).json({
      success: false,
      data: null,
      error: err.message,
    });
    return;
  }

  // Error inesperado (bug, error de programación, librería externa, etc.)
  logger.fatal(
    {
      err,
      stack: err.stack,   // stack trace siempre en errores inesperados
      url: req.originalUrl,
      method: req.method,
    },
    "Error inesperado no controlado",
  );

  res.status(500).json({
    success: false,
    data: null,
    // NUNCA exponer stack trace, mensaje interno ni detalles al cliente
    error: "Error interno del servidor",
  });
}
