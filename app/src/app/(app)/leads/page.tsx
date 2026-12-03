import { AuthGuard } from '@/components/layout/AuthGuard'
import { LeadAdmin } from '@/components/functional/lead/LeadAdmin'

export default function Page() {
  return (
    <AuthGuard roles={['admin']}>
      <LeadAdmin />
    </AuthGuard>
  )
}
