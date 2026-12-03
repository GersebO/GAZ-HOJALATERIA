// src/components/layout/Header.tsx
'use client'

import { useRouter } from 'next/navigation'
import { useAuth } from '@/store/hooks/useAuth.hook'
import { Badge } from '@/components/ui/atoms/badge'
import { Button } from '@/components/ui/atoms/button'

export const Header: React.FC = () => {
  const { user, authLogout } = useAuth()
  const router = useRouter()

  const handleLogout = async () => {
    await authLogout()
    router.replace('/login')
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-6">
      <div /> {/* Espacio izquierdo — agregar breadcrumbs si se necesita */}
      {user && (
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">{user.email}</span>
          <Badge variant="secondary">{user.role}</Badge>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            Cerrar sesión
          </Button>
        </div>
      )}
    </header>
  )
}
