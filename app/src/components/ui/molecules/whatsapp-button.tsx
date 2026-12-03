import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/atoms/button'
import { cn } from '@/lib/utils'

export interface WhatsappAction {
  /** Enlace wa.me con el mensaje ya escrito */
  href: string
  /** Se llama al hacer clic (medición) */
  onClick?: () => void
}

interface WhatsappButtonProps extends WhatsappAction {
  /** Texto del botón */
  label: string
  /** Estilo */
  variant?: 'whatsapp' | 'brand' | 'ink'
  /** Tamaño */
  size?: 'sm' | 'touch' | 'hero'
  /** Botón redondo flotante: el texto queda solo para lectores de pantalla */
  floating?: boolean
  className?: string
}

export function WhatsappButton({ href, onClick, label, variant = 'whatsapp', size = 'touch', floating, className }: WhatsappButtonProps) {
  return (
    <Button
      asChild
      variant={variant}
      size={size}
      className={cn('rounded-full', floating && 'fixed right-4 bottom-4 z-40 size-14 p-0 shadow-lg [&_svg:not([class*=size-])]:size-7', className)}
    >
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        <MessageCircle aria-hidden />
        <span className={cn(floating && 'sr-only')}>{label}</span>
      </a>
    </Button>
  )
}
