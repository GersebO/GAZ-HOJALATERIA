// src/app/(public)/login/page.tsx
import { Suspense } from 'react'
import { LoginForm } from '@/components/functional/auth/LoginForm'

// Suspense es requerido porque LoginForm usa useSearchParams (?next=...)
export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
