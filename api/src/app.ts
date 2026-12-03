// src/app.ts
import express from "express";
import { z } from "zod";
import path from "path";
import cookieParser from "cookie-parser";
import hpp from "hpp";
import config from "./utils/config";
import { securityHeaders } from "./middlewares/securityHeaders";
import { corsMiddleware } from "./middlewares/cors";
import { generalLimiter } from "./middlewares/rateLimiter";
import { requestLogger } from "./middlewares/requestLogger";
import { errorHandler } from "./middlewares/errorHandler";
import { notFoundHandler } from "./middlewares/notFoundHandler";
import pool from "./utils/database";
import router from "./routers";

z.config(z.locales.es()); // mensajes de validación en español

const app = express();

// ─── Confianza en Proxy/LB (obligatorio si está detrás de nginx, AWS ALB, etc.) ───
app.set("trust proxy", 1);

// ─── Middlewares de Seguridad (el orden importa) ───
app.use(securityHeaders);   // Headers de seguridad (Helmet) — primero siempre
app.use(corsMiddleware);    // CORS — antes de parsear el body
app.use(generalLimiter);   // Rate limiting global
app.use(hpp());            // HTTP Parameter Pollution

// ─── Parseo de Body y Cookies ───
app.use(express.json({ limit: "10kb" }));                       // Limitar tamaño del body (protección DoS)
app.use(express.urlencoded({ extended: false, limit: "10kb" }));
app.use(cookieParser());                                         // Para leer refresh tokens en cookies

// ─── Logging de Requests ───
app.use(requestLogger);

// ─── Health Check (sin autenticación, para load balancers y orquestadores) ───
app.get("/health", async (_req, res) => {
  // Health check enriquecido: verifica conectividad a la BD
  try {
    const client = await pool.connect();
    try {
      await client.query("SELECT 1");
    } finally {
      client.release();
    }

    res.status(200).json({
      status: "ok",
      service: config.apiName,
      version: config.apiVersion,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      db: "connected",
    });
  } catch {
    res.status(503).json({
      status: "error",
      service: config.apiName,
      timestamp: new Date().toISOString(),
      db: "disconnected",
    });
  }
});

// ─── Fotos de trabajos (públicas; CORP cross-origin para que el front en otro puerto las muestre) ───
app.use(
  "/uploads",
  express.static(path.resolve(config.uploadsDir), {
    maxAge: "30d",
    immutable: true,
    setHeaders: (res) => res.setHeader("Cross-Origin-Resource-Policy", "cross-origin"),
  }),
);

// ─── Rutas de la API (con prefijo de versión), incluida la autenticación: /api/v1/auth/* ───
app.use(`/api/${config.apiVersion}`, router);

// ─── Manejo de errores (SIEMPRE al final, después de todas las rutas) ───
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
