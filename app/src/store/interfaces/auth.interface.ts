// src/store/interfaces/auth.interface.ts
import type { UserRole } from './response.interface'

export interface ILoginPayload {
  email: string
  password: string
}

export interface ITokenPayload {
  sub: string    // user id
  email: string
  role: UserRole // sincronizado con UserRole en response.interface.ts
  exp: number    // timestamp de expiración
  iat: number    // timestamp de emisión
}

export interface IAuthUser {
  id: string
  email: string
  role: UserRole // sincronizado con UserRole en response.interface.ts
}
