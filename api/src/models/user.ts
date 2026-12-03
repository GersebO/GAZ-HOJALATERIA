// src/models/user.ts
// Todas las llamadas pasan por dbQuery: retornan el dato o lanzan el AppError correspondiente.
import { dbQuery } from "../utils/database";
import * as queries from "../queries/user";
import type { UserRole } from "../interfaces/response";
import {
  User,
  UserWithPassword,
  UserPublic,
  StoredRefreshToken,
} from "../interfaces/models/user";

// ─── Autenticación ───

/** Lanza NotFoundError (AP404) si el email no existe. Única función que trae passwordHash. */
export function getByEmail(email: string): Promise<UserWithPassword> {
  return dbQuery(queries.getByEmail, [email]);
}

/** Lanza NotFoundError (AP404) si el usuario no existe, fue eliminado o está inactivo. */
export function getActiveById(id: string): Promise<UserPublic> {
  return dbQuery(queries.getActiveById, [id]);
}

export function insertRefreshToken(
  userId: string,
  tokenHash: string,
  expiresAt: Date,
): Promise<{ id: string }> {
  return dbQuery(queries.insertRefreshToken, [userId, tokenHash, expiresAt]);
}

/** Incluye tokens revocados (para detectar reuso). Lanza NotFoundError (AP404) si no existe. */
export function getRefreshTokenByHash(tokenHash: string): Promise<StoredRefreshToken> {
  return dbQuery(queries.getRefreshTokenByHash, [tokenHash]);
}

/** Lanza ConflictError (AP409) si el token ya estaba revocado. */
export function revokeRefreshToken(tokenId: string): Promise<{ id: string }> {
  return dbQuery(queries.revokeRefreshToken, [tokenId]);
}

export function revokeAllRefreshTokens(userId: string): Promise<{ revokedCount: number }> {
  return dbQuery(queries.revokeAllRefreshTokens, [userId]);
}

export function blacklistToken(
  jti: string,
  userId: string,
  expiresAt: Date,
): Promise<{ jti: string }> {
  return dbQuery(queries.blacklistToken, [jti, userId, expiresAt]);
}

export async function isTokenBlacklisted(jti: string): Promise<boolean> {
  const result = await dbQuery<{ blacklisted: boolean }>(queries.isTokenBlacklisted, [jti]);
  return result.blacklisted;
}

// ─── Gestión de usuarios (CRUD) ───

export function getAll(): Promise<User[]> {
  return dbQuery(queries.getAll);
}

/** Incluye usuarios inactivos. Lanza NotFoundError (AP404) si no existe o fue eliminado. */
export function getById(id: string): Promise<User> {
  return dbQuery(queries.getById, [id]);
}

/**
 * Crea (id null) o actualiza un usuario. passwordHash / isActive null = no cambiar.
 * AP422 (falta contraseña al crear) · AP404 · AP409 (email duplicado o último admin)
 */
export function upsert(
  id: string | null,
  email: string,
  role: UserRole,
  passwordHash: string | null,
  isActive: boolean | null,
): Promise<User> {
  return dbQuery(queries.upsert, [id, email, role, passwordHash, isActive]);
}

/** Lista actualizada. AP404 si no existe · AP409 si es el último admin activo. */
export function remove(id: string): Promise<User[]> {
  return dbQuery(queries.remove, [id]);
}

/** Elimina tokens expirados (db-guide §13.6). */
export function cleanupTokens(): Promise<{ blacklist: number; refreshTokens: number }> {
  return dbQuery(queries.cleanupTokens);
}
