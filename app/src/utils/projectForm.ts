import type { IProject, IProjectUpsertPayload, ProjectService } from '@/store/interfaces/project.interface'

/** "Campana XL" → "campana-xl" */
export function slugify(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)
}

export type ProjectFormValues = {
  title: string; service: string; material: string; description: string; sortOrder: string; isActive: boolean
}

export const projectToForm = (project: IProject | null): ProjectFormValues => ({
  title: project?.title ?? '',
  service: project?.service ?? 'ductos-canaletas',
  material: project?.material ?? '',
  description: project?.description ?? '',
  sortOrder: String(project?.sortOrder ?? 0),
  isActive: project?.isActive ?? true,
})

export const formToProject = (values: ProjectFormValues, current: IProject | null): IProjectUpsertPayload => ({
  id: current?.id,
  // El identificador no cambia al editar el título
  slug: current?.slug ?? slugify(values.title),
  service: values.service as ProjectService,
  title: values.title,
  material: values.material,
  description: values.description,
  sortOrder: values.sortOrder.trim() === '' ? 0 : Number(values.sortOrder),
  isActive: values.isActive,
})
