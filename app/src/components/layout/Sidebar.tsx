'use client'

import { usePathname } from 'next/navigation'
import { Images, Inbox } from 'lucide-react'
import { useAuth } from '@/store/hooks/useAuth.hook'
import type { UserRole } from '@/store/interfaces/response.interface'
import { AppSidebar, type NavEntry } from '@/components/ui/organisms/app-sidebar'

interface NavItem extends NavEntry {
  roles?: UserRole[]
}

// Los roles deben coincidir con los authorize(...) de cada router en la API
const navItems: NavItem[] = [
  { id: 'leads', href: '/leads', label: 'Solicitudes', icon: Inbox, roles: ['admin'] },
  { id: 'projects', href: '/projects', label: 'Trabajos', icon: Images, roles: ['admin'] },
]

export const Sidebar: React.FC = () => {
  const pathname = usePathname()
  const { user } = useAuth()
  const visibleItems = navItems.filter((item) => !item.roles || (user !== null && item.roles.includes(user.role)))
  const activeId = visibleItems.find((item) => pathname.startsWith(item.href))?.id ?? ''
  return <AppSidebar items={visibleItems} activeId={activeId} />
}
