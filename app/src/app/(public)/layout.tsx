import { AuthLayout } from '@/components/ui/templates/auth-layout'
import { brand } from '@/config/brand'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-dvh">
      <AuthLayout brand={brand}>{children}</AuthLayout>
    </div>
  )
}
