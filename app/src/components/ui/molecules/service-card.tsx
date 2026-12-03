import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/atoms/card'
import type { WhatsappAction } from '@/components/ui/molecules/whatsapp-button'

interface ServiceCardProps {
  /** Ícono del servicio */
  icon: LucideIcon
  /** Nombre */
  name: string
  /** Descripción corta */
  description: string
  /** Enlace "Cotizar" a WhatsApp */
  whatsapp: WhatsappAction
}

export function ServiceCard({ icon: Icon, name, description, whatsapp }: ServiceCardProps) {
  return (
    <Card data-slot="service-card" className="h-full bg-background transition-colors hover:ring-brand">
      <CardContent className="flex h-full flex-col gap-3">
        <Icon aria-hidden className="size-8 text-brand" />
        <h3 className="text-lg font-bold">{name}</h3>
        <p className="flex-1 text-sm text-muted-foreground">{description}</p>
        <a href={whatsapp.href} onClick={whatsapp.onClick} target="_blank" rel="noopener noreferrer" className="w-fit py-2 font-extrabold text-brand" aria-label={`Cotizar ${name} por WhatsApp`}>
          Cotizar →
        </a>
      </CardContent>
    </Card>
  )
}
