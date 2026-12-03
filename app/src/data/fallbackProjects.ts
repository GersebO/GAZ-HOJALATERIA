// Copia de los trabajos iniciales (api/migrations/006_seed.sql): se muestra si la API no responde
import type { IProject, ProjectService } from '@/store/interfaces/project.interface'

const item = (slug: string, service: ProjectService, title: string, description: string, sortOrder: number): IProject => ({
  id: slug, slug, service, title, description, material: 'Por confirmar', images: [], isActive: true, sortOrder,
  createdAt: '2026-12-02T00:00:00Z', updatedAt: null,
})

export const fallbackProjects: IProject[] = [
  item('canaletas', 'ductos-canaletas', 'Canaletas a medida', 'Recolección de aguas lluvias fabricada según las medidas del techo.', 1),
  item('campana-quincho', 'campanas-parrillas', 'Campana para quincho', 'Campana de extracción de humo diseñada para el espacio de la parrilla.', 2),
  item('coronacion', 'forros-coronaciones', 'Coronación de muro', 'Protección del borde superior del muro para evitar filtraciones.', 3),
  item('gabinete', 'gabinetes-lucarnas', 'Gabinete metálico', 'Gabinete protector fabricado a la medida requerida.', 4),
]
