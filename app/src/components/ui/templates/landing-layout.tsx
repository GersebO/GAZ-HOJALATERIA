import Link from 'next/link'
import { Logo, type LogoBrand } from '@/components/ui/atoms/logo'

interface LandingLayoutProps {
  /** Marca (el logo vive en el template) */
  brand: LogoBrand
  /** Destino del logo */
  homeHref: string
  /** Navegación del encabezado fijo */
  header: React.ReactNode
  /** Pie de página */
  footer?: React.ReactNode
  /** Elemento flotante */
  floating?: React.ReactNode
  children: React.ReactNode
}

/** Página pública de la landing. Excepción aprobada en GAZ-001 (el estándar trae app-shell y auth-layout). */
export function LandingLayout({ brand, homeHref, header, footer, floating, children }: LandingLayoutProps) {
  return (
    <>
    <div className="@container/landing min-h-dvh w-full">
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2.5">
          <Link href={homeHref} aria-label="Inicio"><Logo brand={brand} /></Link>
          {header}
        </div>
      </header>
      <main>{children}</main>
      {footer}
    </div>
    {/* Fuera del contenedor: en navegadores antiguos @container atraparía un elemento fixed */}
    {floating}
    </>
  )
}
