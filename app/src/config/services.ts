// Sincronizar con: api/src/schemas/lead.ts → PROJECT_SERVICES / LEAD_SERVICES
import type { LeadService } from '@/store/interfaces/lead.interface'
import type { ProjectService } from '@/store/interfaces/project.interface'

export const PROJECT_SERVICES: { id: ProjectService; name: string; description: string }[] = [
  { id: 'ductos-canaletas', name: 'Ductos y Canaletas', description: 'Fabricación a medida para ventilación y recolección de aguas lluvias.' },
  { id: 'campanas-parrillas', name: 'Campanas y Parrillas', description: 'Diseño y fabricación para quinchos y cocinas industriales.' },
  { id: 'forros-coronaciones', name: 'Forros y Coronaciones', description: 'Protección para techumbres y muros contra filtraciones.' },
  { id: 'gabinetes-lucarnas', name: 'Gabinetes y Lucarnas', description: 'Estructuras protectoras e iluminación natural a la medida.' },
]

export const LEAD_SERVICE_OPTIONS: { value: LeadService; label: string }[] = [
  { value: 'general', label: 'Hojalatería General / Otro' },
  ...PROJECT_SERVICES.map((s) => ({ value: s.id, label: s.name })),
]

export const serviceName = (id: LeadService): string => LEAD_SERVICE_OPTIONS.find((o) => o.value === id)?.label ?? id
