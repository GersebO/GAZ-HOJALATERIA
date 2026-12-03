// src/server.ts
import config from "./utils/config";
import logger from "./utils/logger";
import pool, { testConnection } from "./utils/database";
import app from "./app";
import * as AuthService from "./services/auth";
import * as NotificationService from "./services/notification";
import { mailConfigured } from "./utils/mailer";

async function startServer(): Promise<void> {
  // Verificar conexión a BD antes de aceptar requests
  // Si falla, el proceso termina con exit(1)
  await testConnection();

  const server = app.listen(config.apiPort, config.apiHost, () => {
    logger.info(
      {
        port: config.apiPort,
        env: config.nodeEnv,
        version: config.apiVersion,
      },
      `${config.apiName} iniciado correctamente`,
    );
  });

  // Limpieza diaria de tokens expirados (db-guide §13.6, sin pg_cron)
  const cleanup = () =>
    AuthService.cleanupTokens().catch((err) => logger.error({ err }, "Falló la limpieza de tokens"));
  void cleanup();
  setInterval(cleanup, 24 * 60 * 60 * 1000).unref();

  // Reintento de correos pendientes (la solicitud ya está guardada)
  if (!mailConfigured()) logger.warn("SMTP sin configurar: las solicitudes se guardan pero no se notifican");
  void NotificationService.processPendingSafely();
  setInterval(() => void NotificationService.processPendingSafely(), 60 * 1000).unref();

  // ─── Graceful Shutdown ───
  const shutdown = async (signal: string) => {
    logger.info(`Señal ${signal} recibida. Cerrando servidor...`);

    server.close(async () => {
      logger.info("Servidor HTTP cerrado. Cerrando pool de BD...");

      try {
        await pool.end();
        logger.info("Pool de base de datos cerrado. Saliendo.");
      } catch (err) {
        logger.error({ err }, "Error al cerrar pool de base de datos");
      }

      process.exit(0);
    });

    // Forzar cierre si las conexiones activas tardan más de 30 segundos
    setTimeout(() => {
      logger.error("Cierre forzado después de 30 segundos");
      process.exit(1);
    }, 30000);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM")); // Kubernetes, Docker stop
  process.on("SIGINT", () => shutdown("SIGINT"));   // Ctrl+C local

  // Capturar errores no manejados a nivel de proceso
  process.on("unhandledRejection", (reason) => {
    logger.fatal({ reason }, "Unhandled Rejection — cerrando proceso");
    process.exit(1);
  });

  process.on("uncaughtException", (error) => {
    logger.fatal({ error }, "Uncaught Exception — cerrando proceso");
    process.exit(1);
  });
}

startServer();
