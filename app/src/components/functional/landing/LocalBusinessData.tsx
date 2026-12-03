import { business } from '@/config/brand'
import { config } from '@/utils/config'

/** Datos del negocio para buscadores (schema.org). */
export const LocalBusinessData: React.FC = () => {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    name: business.name,
    url: config.siteUrl,
    telephone: `+${business.phoneNumber}`,
    sameAs: [business.instagramUrl],
    address: { '@type': 'PostalAddress', streetAddress: 'Avenida Central 316', addressLocality: 'El Bosque', addressRegion: 'Santiago', addressCountry: 'CL' },
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}
