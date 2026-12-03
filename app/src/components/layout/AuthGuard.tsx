// src/components/layout/AuthGuard.tsx
'use client'

import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/store/hooks/useAuth.hook'
import { Spinner } from '@/components/ui/atoms/spinner'
import type { UserRole } from '@/store/interfaces/response.interface'

interface AuthGuardProps {
  children: React.ReactNode
  roles?: UserRole[]          // sin roles = cualquier usuario autenticado
}

export function AuthGuard({ children, roles }: AuthGuardProps) {
  const { user, isInitialized, authRestoreSession } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  // 1. Restaurar la sesión una sola vez al cargar la app
  useEffect(() => {
    if (!isInitialized) authRestoreSession()
  }, [isInitialized, authRestoreSession])

  const isAllowed = user !== null && (!roles || roles.includes(user.role))

  // 3, 4 y 5. Redirigir cuando ya se sabe que no hay sesión o no hay permiso
  useEffect(() => {
    if (!isInitialized) return
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`)
    } else if (!isAllowed) {
      router.replace('/')
    }
  }, [isInitialized, user, isAllowed, router, pathname])

  if (!isInitialized || !isAllowed) return <Spinner />
  return <>{children}</>
}
