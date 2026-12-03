// src/interfaces/auth.ts
import type { UserRole } from "./response";

export interface JwtPayload {
  sub: string;        // user id
  email: string;
  role: UserRole;     // tipado estricto — sincronizado con UserRole en response.ts
  iat?: number;
  exp?: number;
  iss?: string;
  jti?: string;       // JWT ID único para blacklisting
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

// Extensión global de Express.Request para incluir el usuario autenticado
// Esto habilita req.user en cualquier parte del código con tipado completo
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
