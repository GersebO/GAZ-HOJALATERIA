// src/middlewares/cors.ts
import cors from "cors";
import config from "../utils/config";
import logger from "../utils/logger";

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    // Permitir requests sin origin (curl, Postman, health checks, service-to-service)
    if (!origin) {
      callback(null, true);
      return;
    }

    if (config.corsAllowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      logger.warn({ origin }, "Solicitud bloqueada por CORS");
      callback(new Error("No permitido por CORS"));
    }
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Request-ID"],
  exposedHeaders: ["X-Request-ID"],   // Para trazabilidad en el cliente
  credentials: true,                  // Necesario para cookies (refresh tokens)
  maxAge: 86400,                      // Cachear preflight por 24 horas
  preflightContinue: false,
  optionsSuccessStatus: 204,
});
