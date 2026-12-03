// src/middlewares/auth.ts
import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import * as AuthService from "../services/auth";
import type { JwtPayload } from "../interfaces/auth";
import type { UserRole } from "../interfaces/response";
import logger from "../utils/logger";

function rejectUnauthorized(req: Request, res: Response, message: string): void {
  logger.warn({ ip: req.ip }, `Autenticación fallida: ${message}`);
  res.status(401).json({ success: false, data: null, error: message });
}

/**
 * Middleware de autenticación.
 * 1. Verifica el JWT en el header Authorization: Bearer <token> (firma, issuer, expiración).
 * 2. Verifica que el token no esté en la blacklist (revocado por logout).
 * Si ambos pasan, adjunta el payload a req.user y llama next().
 *
 * Es async: un error de BD al consultar la blacklist se pasa a next(err) → 500.
 * Express 4 no captura promesas rechazadas, por eso el try/catch explícito.
 */
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    rejectUnauthorized(req, res, "Token de autenticación no proporcionado");
    return;
  }

  const token = authHeader.split(" ")[1];

  let payload: JwtPayload;
  try {
    payload = verifyAccessToken(token);
  } catch (err: unknown) {
    const message =
      err instanceof Error && err.name === "TokenExpiredError"
        ? "Token expirado"
        : "Token inválido";
    rejectUnauthorized(req, res, message);
    return;
  }

  // Todos los tokens emitidos llevan jti; uno sin jti no fue emitido por este servicio
  if (!payload.jti) {
    rejectUnauthorized(req, res, "Token inválido");
    return;
  }

  try {
    if (await AuthService.isTokenRevoked(payload.jti)) {
      rejectUnauthorized(req, res, "Token revocado");
      return;
    }
  } catch (err) {
    next(err);
    return;
  }

  req.user = payload;
  next();
}

/**
 * Middleware de autorización por roles.
 * SIEMPRE se usa después de authenticate().
 * Los roles permitidos son tipados con UserRole, por lo que TypeScript detecta
 * en compilación si se pasa un rol que no existe en el sistema.
 *
 * Uso en router:
 *   router.delete("/remove/:id", authenticate, authorize("admin"), AreaController.remove);
 *   router.post("/upsert", authenticate, authorize("admin", "editor"), AreaController.upsert);
 */
export function authorize(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        data: null,
        error: "No autenticado",
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn(
        { userId: req.user.sub, role: req.user.role, required: allowedRoles },
        "Acceso denegado por rol insuficiente",
      );
      res.status(403).json({
        success: false,
        data: null,
        error: "No tiene permisos para acceder a este recurso",
      });
      return;
    }

    next();
  };
}
