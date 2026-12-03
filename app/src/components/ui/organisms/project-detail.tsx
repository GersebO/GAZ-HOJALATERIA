'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/atoms/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/atoms/dialog'
import { ProjectImage } from '@/components/ui/atoms/project-image'
import { WhatsappButton, type WhatsappAction } from '@/components/ui/molecules/whatsapp-button'
import { cn } from '@/lib/utils'

export interface ProjectDetailData {
  slug: string
  title: string
  description: string
  material: string
  images: { src: string; alt: string }[]
  whatsapp: WhatsappAction
}

interface ProjectDetailProps {
  /** Trabajo abierto; null = ventana cerrada */
  project: ProjectDetailData | null
  /** Botón cerrar, tecla Escape o clic fuera */
  onClose: () => void
}

function Gallery({ project }: { project: ProjectDetailData }) {
  const [index, setIndex] = useState(0)
  const current = project.images[index]
  return (
    <div className="space-y-2">
      <ProjectImage src={current?.src} alt={current?.alt || project.title} eager className="rounded-xl" />
      {project.images.length > 1 && (
        <ul className="flex flex-wrap gap-2">
          {project.images.map((image, i) => (
            <li key={image.src}>
              <button type="button" onClick={() => setIndex(i)} aria-label={`Ver foto ${i + 1}`} aria-pressed={i === index} className={cn('block w-18 cursor-pointer overflow-hidden rounded-lg border-2', i === index ? 'border-brand' : 'border-transparent')}>
                <ProjectImage src={image.src} alt={image.alt || `${project.title} ${i + 1}`} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function ProjectDetail({ project, onClose }: ProjectDetailProps) {
  return (
    <Dialog open={project !== null} onOpenChange={(open) => { if (!open) onClose() }}>
      {project && (
        <DialogContent showCloseButton={false} className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
          <DialogClose asChild>
            <Button variant="outline" size="touch" className="w-fit justify-self-end"><X aria-hidden /> Cerrar</Button>
          </DialogClose>
          {/* key: al cambiar de trabajo la galería vuelve a la primera foto */}
          <Gallery key={project.slug} project={project} />
          <DialogTitle className="text-2xl font-black uppercase">{project.title}</DialogTitle>
          <DialogDescription className="text-base">{project.description}</DialogDescription>
          {project.material && <p><strong>Material:</strong> {project.material}</p>}
          <WhatsappButton {...project.whatsapp} label="Cotizar algo similar" />
        </DialogContent>
      )}
    </Dialog>
  )
}
