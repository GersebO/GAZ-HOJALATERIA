import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface NavEntry {
  id: string
  href: string
  label: string
  icon: LucideIcon
}

interface AppSidebarProps {
  /** Opciones del menú */
  items: NavEntry[]
  /** id de la opción activa */
  activeId: string
}

export function AppSidebar({ items, activeId }: AppSidebarProps) {
  return (
    <nav aria-label="Panel" className="flex gap-1 overflow-x-auto @3xl/shell:flex-col">
      {items.map(({ id, href, label, icon: Icon }) => (
        <Link
          key={id}
          href={href}
          aria-current={id === activeId ? 'page' : undefined}
          className={cn('flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap', id === activeId ? 'bg-brand text-brand-foreground' : 'hover:bg-white/10')}
        >
          <Icon aria-hidden className="size-4" /> {label}
        </Link>
      ))}
    </nav>
  )
}
