// src/middlewares/rateLimiter.ts
import rateLimit from "express-rate-limit";
import config from "../utils/config";

// Rate limiter general — aplica a todos los endpoints
export const generalLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs, // 15 minutos por defecto
  max: config.rateLimit.maxRequests,
  skip: (req) => req.path.startsWith("/uploads/") || req.path === "/health", // fotos y monitoreo no cuentan   // 100 requests por ventana
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    error: "Demasiadas peticiones. Intente nuevamente más tarde.",
  },
  // Sin keyGenerator propio: el default usa req.ip, que ya considera el proxy gracias a
  // app.set("trust proxy", 1) (sección 22) y agrupa IPv6 por subred. Leer el header
  // X-Forwarded-For a mano permitiría a un cliente inventar una IP distinta en cada request.
});

// Rate limiter estricto para endpoints de autenticación
// Solo 10 intentos por ventana de 15 minutos para prevenir brute force
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    error: "Demasiados intentos de autenticación. Intente en 15 minutos.",
  },
  skipSuccessfulRequests: true, // No contar requests exitosos contra el límite
});

// Medición pública (POST /events/register): evita que se inflen las estadísticas
export const eventLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    error: "Demasiadas solicitudes. Intente nuevamente en un minuto.",
  },
});

// Formulario público (POST /leads/create): frena el envío masivo de solicitudes
export const leadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    data: null,
    error: "Demasiadas solicitudes. Intente en 15 minutos o escríbanos por WhatsApp.",
  },
});
