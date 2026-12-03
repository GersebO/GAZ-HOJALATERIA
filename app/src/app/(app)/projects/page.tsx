import { AuthGuard } from '@/components/layout/AuthGuard'
import { ProjectAdmin } from '@/components/functional/project/ProjectAdmin'

export default function Page() {
  return (
    <AuthGuard roles={['admin']}>
      <ProjectAdmin />
    </AuthGuard>
  )
}
