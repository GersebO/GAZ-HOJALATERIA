// src/services/auth.ts
import bcrypt from "bcryptjs";
import * as UserModel from "../models/user";
import {
  generateTokenPair,
  verifyRefreshToken,
  hashToken,
  getTokenExpiration,
} from "../utils/jwt";
import { TokenPair, JwtPayload } from "../interfaces/auth";
import { UserPublic, UserWithPassword, StoredRefreshToken } from "../interfaces/models/user";
import { UnauthorizedError, NotFoundError, ConflictError } from "../utils/errors";
import logger from "../utils/logger";

const SALT_ROUNDS = 12;

/**
 * En auth, "no encontrado" y "conflicto" NUNCA se exponen como 404/409:
 * revelarían si un email o token existe. Se convierten siempre en 401 genérico.
 */
function toUnauthorized(err: unknown, message: string): never {
  if (err instanceof NotFoundError || err instanceof ConflictError) {
    throw new UnauthorizedError(message);
  }
  throw err; // cualquier otro error (BD caída, bug) sigue su curso → 500
}

/**
 * Emite un par de tokens y guarda el SHA-256 del refresh token.
 * expires_at se toma del claim `exp` del token firmado: respeta JWT_REFRESH_EXPIRATION.
 */
async function issueTokens(user: UserPublic): Promise<TokenPair> {
  const tokenPair = generateTokenPair({ sub: user.id, email: user.email, role: user.role });

  await UserModel.insertRefreshToken(
    user.id,
    hashToken(tokenPair.refreshToken),
    getTokenExpiration(tokenPair.refreshToken),
  );

  return tokenPair;
}

/**
 * Login: verifica credenciales y retorna par de tokens.
 * IMPORTANTE: los mensajes de error son deliberadamente genéricos
 * para evitar enumeración de usuarios (no revelar si el email existe).
 */
export async function login(email: string, password: string): Promise<TokenPair> {
  let user: UserWithPassword;

  try {
    user = await UserModel.getByEmail(email);
  } catch (err) {
    if (err instanceof NotFoundError) {
      // Ejecutar hash igualmente para prevenir timing attacks
      // (así un email inexistente tarda lo mismo que uno incorrecto)
      await bcrypt.hash(password, SALT_ROUNDS);
    }
    return toUnauthorized(err, "Credenciales inválidas");
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    throw new UnauthorizedError("Credenciales inválidas");
  }

  if (!user.isActive) {
    throw new UnauthorizedError("Credenciales inválidas"); // No revelar que el usuario está inactivo
  }

  return issueTokens(user);
}

/**
 * Refresh: rota el refresh token (el antiguo queda invalidado).
 * Implementa "Refresh Token Rotation" con detección de reuso:
 * si se presenta un refresh token que YA fue revocado → se invalidan TODOS
 * los tokens del usuario (posible robo detectado).
 */
export async function refresh(currentRefreshToken: string): Promise<TokenPair> {
  let decoded: JwtPayload;

  try {
    decoded = verifyRefreshToken(currentRefreshToken);
  } catch {
    throw new UnauthorizedError("Refresh token inválido o expirado");
  }

  // Búsqueda directa por hash (índice único), incluso si está revocado
  let stored: StoredRefreshToken;
  try {
    stored = await UserModel.getRefreshTokenByHash(hashToken(currentRefreshToken));
  } catch (err) {
    return toUnauthorized(err, "Refresh token inválido"); // AP404: nunca emitido o ya purgado
  }

  if (stored.userId !== decoded.sub) {
    throw new UnauthorizedError("Refresh token inválido");
  }

  if (stored.revokedAt) {
    // Reuso de un token ya rotado/revocado: posible robo → cerrar todas las sesiones
    logger.error(
      { userId: decoded.sub },
      "Posible robo de refresh token: reuso de token revocado",
    );
    await UserModel.revokeAllRefreshTokens(decoded.sub);
    throw new UnauthorizedError("Refresh token inválido");
  }

  try {
    // Revocar el token actual (rotación). AP409 si otra request concurrente ya lo usó.
    await UserModel.revokeRefreshToken(stored.id);

    // Datos actualizados del usuario. AP404 si fue eliminado o desactivado.
    const user = await UserModel.getActiveById(decoded.sub);

    return await issueTokens(user);
  } catch (err) {
    return toUnauthorized(err, "Refresh token inválido");
  }
}

/**
 * Logout: invalida el access token actual (blacklist) y todas las sesiones del usuario.
 */
export async function logout(user: JwtPayload): Promise<void> {
  if (user.jti && user.exp) {
    await UserModel.blacklistToken(user.jti, user.sub, new Date(user.exp * 1000));
  }
  await UserModel.revokeAllRefreshTokens(user.sub);
}

/**
 * ¿El access token fue revocado (logout)? Lo usa el middleware authenticate.
 */
export function isTokenRevoked(jti: string): Promise<boolean> {
  return UserModel.isTokenBlacklisted(jti);
}

/**
 * Me: retorna el perfil del usuario autenticado (solo si sigue activo).
 */
export async function me(userId: string): Promise<UserPublic> {
  try {
    return await UserModel.getActiveById(userId);
  } catch (err) {
    return toUnauthorized(err, "Usuario no encontrado");
  }
}

/** Tarea diaria: elimina tokens expirados. */
export function cleanupTokens(): Promise<unknown> {
  return UserModel.cleanupTokens();
}
