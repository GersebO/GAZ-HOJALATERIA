import { AuthGuard } from '@/components/layout/AuthGuard'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { AppShell } from '@/components/ui/templates/app-shell'
import { brand } from '@/config/brand'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="h-dvh">
        <AppShell brand={{ ...brand, href: '/leads' }} sidebar={<Sidebar />} header={<Header />}>
          {children}
        </AppShell>
      </div>
    </AuthGuard>
  )
}
