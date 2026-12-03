'use client'

import { useEffect, useState } from 'react'
import { BrickWall, Flame, Package, Waves, type LucideIcon } from 'lucide-react'
import { WhatsappButton } from '@/components/ui/molecules/whatsapp-button'
import { HeroBanner } from '@/components/ui/organisms/hero-banner'
import { ProjectCarousel } from '@/components/ui/organisms/project-carousel'
import { ProjectDetail } from '@/components/ui/organisms/project-detail'
import { ServiceGrid } from '@/components/ui/organisms/service-grid'
import { SiteFooter } from '@/components/ui/organisms/site-footer'
import { SiteHeader } from '@/components/ui/organisms/site-header'
import { LandingLayout } from '@/components/ui/templates/landing-layout'
import { brand, business } from '@/config/brand'
import { PROJECT_SERVICES } from '@/config/services'
import { useEvent } from '@/store/hooks/useEvent.hook'
import { useProject } from '@/store/hooks/useProject.hook'
import type { ProjectService } from '@/store/interfaces/project.interface'
import { assetUrl } from '@/utils/assets'
import { whatsappUrl, type WhatsappMessage } from '@/utils/whatsapp'
import { LeadSection } from './LeadSection'

const ICONS: Record<ProjectService, LucideIcon> = {
  'ductos-canaletas': Waves,
  'campanas-parrillas': Flame,
  'forros-coronaciones': BrickWall,
  'gabinetes-lucarnas': Package,
}

const FILTERS = [{ id: '', label: 'Todos' }, ...PROJECT_SERVICES.map((s) => ({ id: s.id, label: s.name }))]

export const Landing: React.FC = () => {
  const { publicList, projectGetPublic } = useProject()
  const { eventTrack } = useEvent()
  const [openSlug, setOpenSlug] = useState<string | null>(null)

  useEffect(() => {
    projectGetPublic()
  }, [projectGetPublic])

  const whatsapp = (message: Exclude<WhatsappMessage, { origin: 'form' }>, slug: string | null = null) => ({
    href: whatsappUrl(message),
    onClick: () => eventTrack({ type: 'whatsapp_click', origin: message.origin, slug }),
  })

  const selected = publicList.find((p) => p.slug === openSlug) ?? null
  const photos = (list: { url: string; alt: string }[]) => list.map((i) => ({ src: assetUrl(i.url), alt: i.alt }))

  const handleOpen = (slug: string) => {
    setOpenSlug(slug)
    eventTrack({ type: 'detail_open', origin: 'project', slug })
  }

  return (
    <LandingLayout
      brand={brand}
      homeHref="/"
      header={<SiteHeader quoteHref="#contacto" />}
      floating={<WhatsappButton {...whatsapp({ origin: 'floating' })} label="Cotizar por WhatsApp" floating className="md:hidden" />}
      footer={
        <SiteFooter
          name={business.name}
          address={business.address}
          phone={business.phone}
          socials={[{ label: business.instagramLabel, href: business.instagramUrl }]}
          privacyHref="/privacidad"
        />
      }
    >
      <HeroBanner whatsapp={whatsapp({ origin: 'hero' })} servicesHref="#servicios" />
      <ServiceGrid
        services={PROJECT_SERVICES.map((s) => ({ ...s, icon: ICONS[s.id], whatsapp: whatsapp({ origin: 'service', service: s.name }) }))}
      />
      <ProjectCarousel
        projects={publicList.map((p) => ({ slug: p.slug, service: p.service, title: p.title, image: photos(p.images)[0] }))}
        filters={FILTERS}
        onOpen={handleOpen}
      />
      <LeadSection />
      <ProjectDetail
        project={selected ? {
          slug: selected.slug, title: selected.title, description: selected.description, material: selected.material,
          images: photos(selected.images), whatsapp: whatsapp({ origin: 'project', title: selected.title }, selected.slug),
        } : null}
        onClose={() => setOpenSlug(null)}
      />
    </LandingLayout>
  )
}
