import { LegalArticle } from '@/components/ui/organisms/legal-article'
import { LandingLayout } from '@/components/ui/templates/landing-layout'
import { brand, business } from '@/config/brand'

export const PrivacyNotice: React.FC = () => (
  <LandingLayout brand={brand} homeHref="/" header={null}>
    <LegalArticle
      title="Aviso de privacidad"
      backHref="/"
      sections={[
        { heading: 'Quién trata tus datos', body: `${business.name}, ${business.address}.` },
        { heading: 'Qué guardamos y para qué', body: 'Si envías el formulario guardamos tu nombre, teléfono, el servicio de interés, los detalles que escribas y la fecha. Los usamos solo para contactarte y preparar tu cotización. No los vendemos ni los usamos para publicidad.' },
        { heading: 'Cuánto tiempo', body: 'Nos proponemos no conservar las solicitudes más de 12 meses, salvo que exista un trabajo en curso; puedes pedir antes que las eliminemos. Tras eliminarlas, pueden seguir hasta 14 días en las copias de respaldo y en el aviso que llega al correo del negocio hasta que se borre.' },
        { heading: 'Medición', body: 'Contamos los clics a WhatsApp, los envíos del formulario y las aperturas de cada trabajo, sin nombres, teléfonos ni identificadores de la visita. La dirección IP se usa de forma temporal, en memoria, para frenar abusos; se registra en el servidor solo ante intentos fallidos de acceso al panel.' },
        { heading: 'Servicios de terceros', body: 'El sitio se entrega a través de Cloudflare y las solicitudes se notifican por correo electrónico. Si escribes por WhatsApp, se aplica la política de WhatsApp.' },
        { heading: 'Tus derechos', body: `Puedes pedir acceso, corrección o eliminación de tus datos escribiendo por WhatsApp o llamando al ${business.phone}.` },
      ]}
    />
  </LandingLayout>
)
