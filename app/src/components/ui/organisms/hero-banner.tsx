import { Button } from '@/components/ui/atoms/button'
import { WhatsappButton, type WhatsappAction } from '@/components/ui/molecules/whatsapp-button'

interface HeroBannerProps {
  /** Botón principal de WhatsApp */
  whatsapp: WhatsappAction
  /** Ancla de la sección de servicios */
  servicesHref: string
}

export function HeroBanner({ whatsapp, servicesHref }: HeroBannerProps) {
  return (
    <section className="flex flex-col items-center gap-6 bg-[radial-gradient(ellipse_at_top_right,rgb(255_107_0/0.25),transparent_55%)] px-4 py-20 text-center @3xl/landing:py-28">
      <h1 className="text-3xl font-black uppercase leading-tight text-white @md/landing:text-5xl @3xl/landing:text-7xl">
        Tu proyecto de <span className="block text-brand">hojalatería empieza aquí</span>
      </h1>
      <p className="max-w-2xl text-lg text-muted-foreground">Fabricación y trabajos a medida para necesidades industriales y residenciales en Santiago.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <WhatsappButton {...whatsapp} label="Cotiza por WhatsApp" size="hero" />
        <Button asChild variant="outline" size="hero"><a href={servicesHref}>Ver Servicios</a></Button>
      </div>
    </section>
  )
}
