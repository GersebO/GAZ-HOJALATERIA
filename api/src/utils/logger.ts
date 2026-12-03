// src/utils/logger.ts
import pino from "pino";
import config from "./config";

const logger = pino({
  level: config.isDev ? "debug" : "info",
  transport: config.isDev
    ? {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:yyyy-mm-dd HH:MM:ss",
          ignore: "pid,hostname",
        },
      }
    : undefined,
  base: {
    service: config.apiName,
    env: config.nodeEnv,
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  // En producción, los logs salen como JSON puro para ingesta en
  // ELK, Datadog, CloudWatch, etc.
  formatters: {
    level: (label) => ({ level: label }),
  },
  redact: {
    // Campos que NUNCA deben aparecer en logs, ni siquiera enmascarados parcialmente
    paths: [
      "req.headers.authorization",
      "req.body.password",
      "*.password",
      "*.token",
      "*.refreshToken",
      "*.passwordHash",
    ],
    censor: "[REDACTED]",
  },
});

export default logger;
