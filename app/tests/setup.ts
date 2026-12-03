// tests/setup.ts
// '/vitest' registra los matchers (toBeInTheDocument, ...) en el expect de Vitest, con sus tipos
import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

// Variables de entorno que config.ts exige
process.env.NEXT_PUBLIC_API_URL = 'http://localhost:4020/api/v1'

// Mock de next/navigation para tests que usen useRouter, usePathname, etc.
vi.mock('next/navigation', () => ({
  useRouter:       () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname:     () => '/',
  useSearchParams: () => new URLSearchParams(),
  redirect:        vi.fn(),
}))

// Mock del cliente HTTP para que los tests no hagan llamadas reales
vi.mock('@/utils/api', () => ({
  api: {
    get:    vi.fn(),
    post:   vi.fn(),
    put:    vi.fn(),
    delete: vi.fn(),
  },
  registerAuthHandlers: vi.fn(),
  refreshAccessToken:   vi.fn(),
}))
