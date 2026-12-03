// src/controllers/auth.ts
import { Request, Response, NextFunction } from "express";
import * as AuthService from "../services/auth";
import config from "../utils/config";
import { getTokenExpiration } from "../utils/jwt";
import { sendResponse } from "../utils/sendResponse";

// La cookie solo viaja al endpoint de refresh: /api/v1/auth/refresh
const REFRESH_COOKIE_PATH = `/api/${config.apiVersion}/auth/refresh`;

/**
 * Configuración de la cookie del refresh token.
 * Se usa tanto en login como en refresh para consistencia.
 * La cookie expira exactamente cuando expira el token (claim `exp`),
 * de modo que respeta JWT_REFRESH_EXPIRATION sin duplicar el valor.
 */
function setRefreshTokenCookie(res: Response, refreshToken: string): void {
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,                // No accesible desde JavaScript
    secure: !config.isDev,         // Solo HTTPS (en desarrollo, http://localhost)
    sameSite: "strict",            // Previene CSRF (requiere front y api en el mismo sitio, ver nota)
    path: REFRESH_COOKIE_PATH,     // Solo se envía al endpoint de refresh
    expires: getTokenExpiration(refreshToken),
  });
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email, password } = req.body;
    const tokens = await AuthService.login(email, password);

    // Refresh token en cookie httpOnly — inaccesible para JS
    setRefreshTokenCookie(res, tokens.refreshToken);

    // Solo el access token va en el body
    sendResponse(req, res, { accessToken: tokens.accessToken }, 200);
  } catch (err) {
    next(err);
  }
}

export async function refresh(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // El refresh token viene de la cookie httpOnly, no del body
    const refreshToken = req.cookies?.refreshToken as string;

    if (!refreshToken) {
      res.status(401).json({
        success: false,
        data: null,
        error: "Refresh token no proporcionado",
      });
      return;
    }

    const tokens = await AuthService.refresh(refreshToken);

    setRefreshTokenCookie(res, tokens.refreshToken);
    sendResponse(req, res, { accessToken: tokens.accessToken }, 200);
  } catch (err) {
    next(err);
  }
}

export async function logout(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    // 1 y 2. Blacklistear el access token actual y revocar todos los refresh tokens
    // (el controller delega en el service: nunca llama a un model directamente)
    await AuthService.logout(req.user!);

    // 3. Limpiar la cookie del refresh token
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: !config.isDev,
      sameSite: "strict",
      path: REFRESH_COOKIE_PATH,
    });

    sendResponse(req, res, { message: "Sesión cerrada correctamente" }, 200);
  } catch (err) {
    next(err);
  }
}

export async function me(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const user = await AuthService.me(req.user!.sub);
    sendResponse(req, res, user, 200);
  } catch (err) {
    next(err);
  }
}
