import type { LucideIcon } from 'lucide-react'
import { ServiceCard } from '@/components/ui/molecules/service-card'
import type { WhatsappAction } from '@/components/ui/molecules/whatsapp-button'

export interface ServiceItem {
  id: string
  icon: LucideIcon
  name: string
  description: string
  whatsapp: WhatsappAction
}

interface ServiceGridProps {
  /** Servicios en orden */
  services: ServiceItem[]
}

export function ServiceGrid({ services }: ServiceGridProps) {
  return (
    <section id="servicios" className="border-t bg-card px-4 py-16">
      <h2 className="mb-10 text-center text-3xl font-black uppercase text-white @3xl/landing:text-5xl">Nuestros <span className="text-brand">Servicios</span></h2>
      <ul className="mx-auto grid max-w-5xl gap-5 @xl/landing:grid-cols-2 @4xl/landing:grid-cols-4">
        {services.map(({ id, ...service }) => <li key={id}><ServiceCard {...service} /></li>)}
      </ul>
    </section>
  )
}
