import { Logo, type LogoBrand } from '@/components/ui/atoms/logo'

interface AuthLayoutProps {
  /** Marca */
  brand: LogoBrand
  children: React.ReactNode
}

export function AuthLayout({ brand, children }: AuthLayoutProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 bg-surface p-4">
      <Logo brand={brand} />
      {children}
    </div>
  )
}
