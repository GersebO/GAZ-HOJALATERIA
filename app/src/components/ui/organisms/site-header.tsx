import { Button } from '@/components/ui/atoms/button'

interface SiteHeaderProps {
  /** Ancla del formulario */
  quoteHref: string
}

export function SiteHeader({ quoteHref }: SiteHeaderProps) {
  return (
    <nav aria-label="Principal" className="ml-auto">
      <Button asChild variant="brand" size="touch" className="px-3 text-sm @md/landing:px-5 @md/landing:text-base"><a href={quoteHref}>Cotizar ahora</a></Button>
    </nav>
  )
}
