// src/store/zustand/auth.store.ts
import { create } from 'zustand'
import { jwtDecode } from 'jwt-decode'
import { authService } from '@/store/services/auth.service'
import { registerAuthHandlers } from '@/utils/api'
import { parseApiError } from '@/utils/apiError'
import { IAuthUser, ILoginPayload, ITokenPayload } from '@/store/interfaces/auth.interface'

interface AuthState {
  // State
  accessToken: string | null
  user: IAuthUser | null
  isInitialized: boolean   // true cuando terminó el intento de restaurar la sesión al cargar la app
  isLoading: boolean
  hasError: boolean
  errorMessage: string

  // Actions
  authLogin: (payload: ILoginPayload) => Promise<boolean>
  authLogout: () => Promise<void>
  authRestoreSession: () => Promise<void>   // Refresh silencioso con la cookie (recarga de página)
  setAccessToken: (token: string) => void   // Lo llama el interceptor al renovar el token
  clearSession: () => void                  // Limpieza local sin llamar a la API
}

function userFromToken(token: string): IAuthUser {
  const decoded = jwtDecode<ITokenPayload>(token)
  return { id: decoded.sub, email: decoded.email, role: decoded.role }
}

const EMPTY_SESSION = {
  accessToken: null,
  user: null,
  isLoading: false,
  hasError: false,
  errorMessage: '',
}

export const useAuthStore = create<AuthState>((set) => ({
  ...EMPTY_SESSION,
  isInitialized: false,

  authLogin: async (payload) => {
    set({ isLoading: true, hasError: false, errorMessage: '' })
    try {
      const { data: response } = await authService.login(payload)
      const token = response.data!.accessToken
      set({ accessToken: token, user: userFromToken(token), isLoading: false, isInitialized: true })
      return true
    } catch (err: unknown) {
      const { message } = parseApiError(err, 'No se pudo iniciar sesión')
      set({ isLoading: false, hasError: true, errorMessage: message })
      return false
    }
  },

  authLogout: async () => {
    set({ isLoading: true })
    try {
      await authService.logout()
    } catch {
      // Si la API falla, la sesión local se limpia igual
    } finally {
      set({ ...EMPTY_SESSION })
    }
  },

  authRestoreSession: async () => {
    try {
      const token = await authService.refresh()
      set({ accessToken: token, user: userFromToken(token) })
    } catch {
      // Sin cookie válida = sin sesión. No es un error que mostrar: AuthGuard redirige a /login
      set({ accessToken: null, user: null })
    } finally {
      set({ isInitialized: true })
    }
  },

  setAccessToken: (token) => set({ accessToken: token, user: userFromToken(token) }),

  clearSession: () => set({ ...EMPTY_SESSION }),
}))

// Conecta el store con el cliente HTTP (api.ts no importa el store: no hay import circular)
registerAuthHandlers({
  getAccessToken: () => useAuthStore.getState().accessToken,
  onTokenRefreshed: (token) => useAuthStore.getState().setAccessToken(token),
  onSessionExpired: () => useAuthStore.getState().clearSession(),
})
