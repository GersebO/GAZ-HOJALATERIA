// src/utils/api.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { config } from './config'
import type { IDataResponse } from '@/store/interfaces/response.interface'

interface AuthHandlers {
  getAccessToken: () => string | null
  onTokenRefreshed: (token: string) => void
  onSessionExpired: () => void
}

let authHandlers: AuthHandlers | null = null

/** El store de auth se registra aquí al crearse (evita el import circular api ↔ store). */
export function registerAuthHandlers(handlers: AuthHandlers): void {
  authHandlers = handlers
}

export const api = axios.create({
  baseURL: config.apiUrl,            // http://localhost:3001/api/v1 — única URL base
  withCredentials: true,             // Envía la cookie httpOnly del refresh token
  headers: { 'Content-Type': 'application/json' },
})

// ─── Request: adjuntar el access token (vive en memoria, en el store) ───
api.interceptors.request.use((axiosConfig) => {
  const token = authHandlers?.getAccessToken()
  if (token) {
    axiosConfig.headers.Authorization = `Bearer ${token}`
  }
  return axiosConfig
})

// ─── Refresh compartido ───
// Si varias requests reciben 401 al mismo tiempo, todas esperan la MISMA promesa:
// se hace un solo refresh. Dos refresh simultáneos con la misma cookie harían que la API
// rechace el segundo (token ya rotado) y cerraría la sesión.
let refreshPromise: Promise<string> | null = null

export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = api
      .post<IDataResponse<{ accessToken: string }>>('/auth/refresh')
      .then(({ data }) => {
        const token = data.data!.accessToken
        authHandlers?.onTokenRefreshed(token)
        return token
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

// En estos endpoints un 401 NO significa "access token expirado": no se intenta refresh.
// (/auth/login → credenciales inválidas; /auth/refresh → la sesión ya no se puede renovar)
const NO_REFRESH_URLS = ['/auth/login', '/auth/refresh']

type RetriableRequest = InternalAxiosRequestConfig & { _retry?: boolean }

// ─── Response: ante un 401, renovar el token y reintentar UNA vez ───
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableRequest | undefined
    const isAuthEndpoint = NO_REFRESH_URLS.some((url) => original?.url?.endsWith(url))

    if (error.response?.status !== 401 || !original || original._retry || isAuthEndpoint) {
      return Promise.reject(error)
    }

    original._retry = true
    try {
      const token = await refreshAccessToken()
      original.headers.Authorization = `Bearer ${token}`
      return api(original)
    } catch {
      // La sesión no se pudo renovar: se limpia el store y AuthGuard redirige a /login
      authHandlers?.onSessionExpired()
      return Promise.reject(error)
    }
  },
)
