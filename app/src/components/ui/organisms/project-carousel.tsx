'use client'

import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/atoms/button'
import { ProjectImage } from '@/components/ui/atoms/project-image'
import { cn } from '@/lib/utils'

export interface CarouselItem {
  slug: string
  service: string
  title: string
  image?: { src: string; alt: string }
}

interface ProjectCarouselProps {
  /** Trabajos visibles */
  projects: CarouselItem[]
  /** Filtros; el id vacío muestra todos */
  filters: { id: string; label: string }[]
  /** Clic en el trabajo del centro */
  onOpen: (slug: string) => void
}

const middle = (length: number) => Math.max(0, Math.floor((length - 1) / 2))

/** Carrusel 3D con arrastre, flechas, teclado y filtro por servicio (RF-F05). */
export function ProjectCarousel({ projects, filters, onOpen }: ProjectCarouselProps) {
  const [filter, setFilter] = useState('')
  const [selected, setSelected] = useState<number | null>(null)
  const dragStart = useRef<number | null>(null)
  const dragged = useRef(false)

  const visible = projects.filter((p) => !filter || p.service === filter)
  const count = visible.length
  const current = Math.min(selected ?? middle(count), Math.max(0, count - 1))
  const go = (index: number) => setSelected(Math.max(0, Math.min(count - 1, index)))
  const move = (step: number) => { if (count) go((current + step + count) % count) }

  const endDrag = (x: number) => {
    if (dragStart.current === null) return
    const delta = x - dragStart.current
    dragStart.current = null
    if (Math.abs(delta) <= 40) return
    dragged.current = true
    go(current - Math.sign(delta) * Math.max(1, Math.round(Math.abs(delta) / 200)))
  }

  return (
    <section id="trabajos" className="overflow-hidden bg-[radial-gradient(ellipse_at_50%_60%,rgb(255_107_0/0.16),transparent_60%)] py-16">
      <h2 className="mb-8 px-4 text-center text-3xl font-black uppercase text-white @3xl/landing:text-5xl">Nuestros <span className="text-brand">Trabajos</span></h2>
      <div className="mb-7 flex flex-wrap justify-center gap-2 px-4">
        {filters.map((f) => (
          <Button key={f.id} variant={filter === f.id ? 'brand' : 'outline'} size="lg" className="rounded-full" aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); setSelected(null) }}>
            {f.label}
          </Button>
        ))}
      </div>
      <div
        role="region"
        aria-roledescription="carrusel"
        aria-label="Trabajos. Usa las flechas para avanzar"
        tabIndex={0}
        className="relative h-[22rem] cursor-grab touch-pan-y select-none [perspective:1400px] active:cursor-grabbing @3xl/landing:h-[30rem]"
        onKeyDown={(e) => { if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1) }}
        onPointerDown={(e) => { dragStart.current = e.clientX; dragged.current = false }}
        onPointerUp={(e) => endDrag(e.clientX)}
        onPointerLeave={(e) => endDrag(e.clientX)}
        onPointerCancel={() => { dragStart.current = null }}
      >
        {visible.map((project, i) => {
          const distance = i - current
          const abs = Math.abs(distance)
          return (
            <button
              key={project.slug}
              type="button"
              data-slot="slide"
              aria-current={abs === 0 ? 'true' : undefined}
              aria-label={abs === 0 ? `Ver detalle de ${project.title}` : `Ir a ${project.title}`}
              tabIndex={abs === 0 ? 0 : -1}
              onClick={() => { if (dragged.current) { dragged.current = false; return } if (abs === 0) onOpen(project.slug); else go(i) }}
              className={cn('absolute top-0 left-1/2 -ml-[min(34vw,200px)] flex h-full w-[min(68vw,400px)] cursor-pointer flex-col overflow-hidden rounded-3xl border bg-secondary transition-[transform,opacity,filter] duration-700 motion-reduce:transition-none', abs === 0 && 'border-brand shadow-[0_30px_70px_rgb(255_107_0/0.28)]')}
              style={{
                transform: `translateX(${distance * 62}%) translateZ(${-abs * 190}px) rotateY(${-Math.sign(distance) * Math.min(abs, 1) * 38}deg)`,
                opacity: abs > 2 ? 0 : 1,
                pointerEvents: abs > 2 ? 'none' : undefined,
                filter: abs ? 'brightness(.45)' : 'none',
                zIndex: 10 - abs,
              }}
            >
              <ProjectImage src={project.image?.src} alt={project.image?.alt || project.title} className="aspect-auto h-full" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-5 pt-16 pb-5 text-left text-xl font-black uppercase text-white">{project.title}</span>
            </button>
          )
        })}
      </div>
      <div className="mt-7 flex items-center justify-center gap-4 px-4">
        <Button variant="outline" size="icon-lg" className="size-12 rounded-full" aria-label="Anterior" onClick={() => move(-1)}><ArrowLeft aria-hidden /></Button>
        <div aria-live="polite" className="grid w-[min(20rem,55vw)] gap-1 text-center">
          <strong>{count ? visible[current].title : 'Pronto subiremos trabajos'}</strong>
          <span className="text-sm text-muted-foreground">{count ? `${current + 1} / ${count}` : ''}</span>
          <span className="block h-[3px] bg-secondary"><span className="block h-full bg-brand transition-[width] duration-500" style={{ width: count ? `${((current + 1) / count) * 100}%` : 0 }} /></span>
        </div>
        <Button variant="outline" size="icon-lg" className="size-12 rounded-full" aria-label="Siguiente" onClick={() => move(1)}><ArrowRight aria-hidden /></Button>
      </div>
    </section>
  )
}
