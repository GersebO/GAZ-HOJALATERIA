import { cn } from '@/lib/utils'

interface CenteredLayoutProps {
  /** Título de la pantalla */
  title: string
  /** Explicación breve bajo el título */
  description?: string
  /** Acción principal, a la derecha del título */
  action?: React.ReactNode
  /** Ancho de la columna: formularios o tablas */
  width?: 'form' | 'wide'
  /** Contenido de la pantalla */
  children: React.ReactNode
}

/** Layout de contenido (va dentro de app-shell): columna centrada con encabezado. */
export function CenteredLayout({ title, description, action, width = 'wide', children }: CenteredLayoutProps) {
  return (
    <section data-slot="centered-layout" className={cn('mx-auto w-full space-y-5', width === 'form' ? 'max-w-3xl' : 'max-w-5xl')}>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold">{title}</h1>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}
