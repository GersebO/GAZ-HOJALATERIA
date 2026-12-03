// src/utils/jwt.ts
import jwt, { SignOptions } from "jsonwebtoken";
import crypto from "crypto";
import config from "./config";
import { JwtPayload, TokenPair } from "../interfaces/auth";

const { jwt: jwtConfig } = config;

/**
 * Genera un par de tokens (access + refresh).
 * Cada token incluye un `jti` (JWT ID) único para permitir blacklisting individual.
 *
 * El `sub` va en el payload y por eso NO se pasa la opción `subject`:
 * jsonwebtoken lanza error si ambos están presentes
 * ('Bad "options.subject" option. The payload already has an "sub" property.').
 */
export function generateTokenPair(
  payload: Omit<JwtPayload, "iat" | "exp" | "iss" | "jti">,
): TokenPair {
  const accessTokenId = crypto.randomUUID();
  const refreshTokenId = crypto.randomUUID();

  const accessToken = jwt.sign(
    { ...payload, jti: accessTokenId },
    jwtConfig.accessSecret,
    {
      expiresIn: jwtConfig.accessExpiration as SignOptions["expiresIn"], // "15m", "1h", ...
      issuer: jwtConfig.issuer,
      algorithm: "HS256",
    },
  );

  const refreshToken = jwt.sign(
    { sub: payload.sub, jti: refreshTokenId },
    jwtConfig.refreshSecret,
    {
      expiresIn: jwtConfig.refreshExpiration as SignOptions["expiresIn"], // "7d", ...
      issuer: jwtConfig.issuer,
      algorithm: "HS256",
    },
  );

  return { accessToken, refreshToken };
}

/**
 * Hash SHA-256 (hex, 64 caracteres) de un refresh token, para guardarlo y buscarlo en BD.
 * No se usa bcrypt: solo considera los primeros 72 bytes, que en un JWT son iguales
 * para todos los tokens del mismo usuario (ver db-guide.md, sección 13.2).
 */
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Fecha de expiración real de un token firmado (claim `exp`).
 * Se usa para expires_at en BD y para la cookie, de modo que ambos respeten
 * JWT_REFRESH_EXPIRATION en vez de un valor fijo.
 */
export function getTokenExpiration(token: string): Date {
  const decoded = jwt.decode(token) as JwtPayload | null;
  if (!decoded?.exp) throw new Error("El token no tiene claim exp");
  return new Date(decoded.exp * 1000);
}

/**
 * Verifica un access token y retorna su payload.
 * Lanza error si el token es inválido, expirado o fue manipulado.
 */
export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, jwtConfig.accessSecret, {
    issuer: jwtConfig.issuer,
    algorithms: ["HS256"],  // CRÍTICO: previene el ataque "algorithm none"
  }) as JwtPayload;
}

/**
 * Verifica un refresh token y retorna su payload.
 */
export function verifyRefreshToken(token: string): JwtPayload {
  return jwt.verify(token, jwtConfig.refreshSecret, {
    issuer: jwtConfig.issuer,
    algorithms: ["HS256"],
  }) as JwtPayload;
}
