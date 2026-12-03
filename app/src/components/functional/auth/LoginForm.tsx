// src/components/functional/auth/LoginForm.tsx
'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/store/hooks/useAuth.hook'
import { Button } from '@/components/ui/atoms/button'
import { Input } from '@/components/ui/atoms/input'
import { Label } from '@/components/ui/atoms/label'
import { Alert, AlertDescription } from '@/components/ui/atoms/alert'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/atoms/card'
import { safeNext } from '@/utils/safeNext'

export const LoginForm: React.FC = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { authLogin, authRestoreSession, user, isInitialized, isLoading, hasError, errorMessage } = useAuth()

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')

  const target = safeNext(searchParams.get('next'))

  // Si ya hay una sesión válida (cookie de refresh), no pedir credenciales
  useEffect(() => {
    if (!isInitialized) authRestoreSession()
  }, [isInitialized, authRestoreSession])

  useEffect(() => {
    if (user) router.replace(target)
  }, [user, router, target])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await authLogin({ email, password })   // si es exitoso, el efecto anterior redirige
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Iniciar sesión</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@ejemplo.com"
              required
              disabled={isLoading}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              disabled={isLoading}
            />
          </div>

          {/* Ej. "Credenciales inválidas" — el mensaje viene de la API */}
          {hasError && (
            <Alert variant="destructive">
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" disabled={isLoading || !email || !password}>
            {isLoading ? 'Ingresando...' : 'Ingresar'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
