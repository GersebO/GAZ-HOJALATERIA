import Link from 'next/link'
import { Logo, type LogoBrand } from '@/components/ui/atoms/logo'

interface AppShellProps {
  /** Marca y destino del logo */
  brand: LogoBrand & { href: string }
  /** Menú */
  sidebar: React.ReactNode
  /** Cabecera */
  header: React.ReactNode
  children: React.ReactNode
}

export function AppShell({ brand, sidebar, header, children }: AppShellProps) {
  return (
    <div className="@container/shell h-full">
      <div className="flex h-full flex-col @3xl/shell:flex-row">
        <aside className="space-y-4 bg-ink p-4 text-ink-foreground @3xl/shell:w-56 @3xl/shell:shrink-0">
          <Link href={brand.href} className="block"><Logo brand={brand} /></Link>
          {sidebar}
        </aside>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {header}
          <main className="flex-1 overflow-auto bg-surface p-4 @3xl/shell:p-6">{children}</main>
        </div>
      </div>
    </div>
  )
}
