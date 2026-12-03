import Link from 'next/link'

interface SiteFooterProps {
  /** Nombre del negocio */
  name: string
  /** Dirección completa */
  address: string
  /** Teléfono visible */
  phone: string
  /** Redes sociales confirmadas */
  socials: { label: string; href: string }[]
  /** Ruta del aviso de privacidad */
  privacyHref: string
}

export function SiteFooter({ name, address, phone, socials, privacyHref }: SiteFooterProps) {
  return (
    <footer className="border-t bg-card px-4 pt-10 pb-28 text-center text-sm text-muted-foreground">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3">
        <p className="text-base font-extrabold text-foreground">{name}</p>
        <p>{address} · <a href={`tel:${phone.replace(/\s/g, '')}`} className="underline">{phone}</a></p>
        <ul className="flex flex-wrap justify-center gap-4">
          {socials.map((s) => <li key={s.href}><a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (se abre en otra pestaña)`} className="font-extrabold text-brand">{s.label}</a></li>)}
        </ul>
        <Link href={privacyHref} className="py-1 underline">Aviso de privacidad</Link>
        <p>© 2026 {name}</p>
      </div>
    </footer>
  )
}
