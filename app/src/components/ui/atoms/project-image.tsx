'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Wrench } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ProjectImageProps {
  /** URL de la foto; sin ella se muestra "Foto pendiente" */
  src?: string
  /** Texto alternativo */
  alt: string
  /** Carga inmediata (foto visible al abrir) */
  eager?: boolean
  className?: string
}

export function ProjectImage({ src, alt, eager, className }: ProjectImageProps) {
  // Se recuerda qué URL falló: al cambiar de foto se vuelve a intentar
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  return (
    <span data-slot="project-image" className={cn('relative block aspect-[4/3] w-full overflow-hidden bg-secondary', className)}>
      {src && src !== failedSrc ? (
        <Image src={src} alt={alt} fill unoptimized draggable={false} loading={eager ? 'eager' : 'lazy'} className="pointer-events-none object-cover" onError={() => setFailedSrc(src)} />
      ) : (
        <span role="img" aria-label={`${alt} (foto pendiente)`} className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
          <Wrench aria-hidden className="size-14" strokeWidth={1.25} />
          <span className="text-xs font-semibold uppercase tracking-widest">Foto pendiente</span>
        </span>
      )}
    </span>
  )
}
