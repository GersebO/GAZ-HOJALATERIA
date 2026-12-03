// src/interfaces/models/user.ts
// Las interfaces reflejan exactamente el jsonb que retornan las funciones de PostgreSQL
// (db-guide.md, secciones 13.4 y 13.5). Ninguna incluye passwordHash salvo UserWithPassword.
import type { UserRole } from "../response";

// user_get_all / user_get_by_id / user_upsert (CRUD de administración)
export interface User {
  id: string;
  email: string;
  role: UserRole;       // sincronizado con UserRole en response.ts
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date | null; // null = nunca modificado
}

// user_get_by_email (solo login)
export interface UserWithPassword extends User {
  passwordHash: string;
}

// user_get_active_by_id: vista parcial usada en el payload JWT y en /api/v1/auth/me
export interface UserPublic {
  id: string;
  email: string;
  role: UserRole;       // sincronizado con UserRole en response.ts
}

// user_refresh_token_get_by_hash
export interface StoredRefreshToken {
  id: string;
  userId: string;
  expiresAt: Date;
  revokedAt: Date | null; // != null → token ya usado/revocado (posible robo si se reutiliza)
}
