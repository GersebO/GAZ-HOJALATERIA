// src/store/hooks/useAuth.hook.ts
import { useAuthStore } from '@/store/zustand/auth.store'

export const useAuth = () => {
  const authLogin          = useAuthStore((s) => s.authLogin)
  const authLogout         = useAuthStore((s) => s.authLogout)
  const authRestoreSession = useAuthStore((s) => s.authRestoreSession)
  const user               = useAuthStore((s) => s.user)
  const isInitialized      = useAuthStore((s) => s.isInitialized)
  const isLoading          = useAuthStore((s) => s.isLoading)
  const hasError           = useAuthStore((s) => s.hasError)
  const errorMessage       = useAuthStore((s) => s.errorMessage)

  return {
    authLogin, authLogout, authRestoreSession,
    user, isInitialized, isLoading, hasError, errorMessage,
  }
}
