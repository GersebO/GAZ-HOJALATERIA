import { cn } from '@/lib/utils'

export interface LogoBrand {
  /** Nombre principal de la marca (en color) */
  name: string
  /** Segunda palabra de la marca */
  tagline?: string
}

interface LogoProps {
  /** Datos de la marca */
  brand: LogoBrand
  className?: string
}

export function Logo({ brand, className }: LogoProps) {
  return (
    <span data-slot="logo" className={cn('text-base font-black whitespace-nowrap sm:text-2xl uppercase text-foreground', className)}>
      <span className="text-brand">{brand.name}</span> {brand.tagline}
    </span>
  )
}
