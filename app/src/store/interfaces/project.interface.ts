// Sincronizar con: api/src/interfaces/models/project.ts y api/src/schemas/project.ts
export type ProjectService = 'ductos-canaletas' | 'campanas-parrillas' | 'forros-coronaciones' | 'gabinetes-lucarnas'

export interface IProjectImage {
  id: string
  url: string
  alt: string
}

export interface IProject {
  id: string
  slug: string
  service: ProjectService
  title: string
  material: string
  description: string
  images: IProjectImage[]
  isActive: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string | null
}

export interface IProjectUpsertPayload {
  id?: string
  slug: string
  service: ProjectService
  title: string
  material: string
  description: string
  isActive: boolean
  sortOrder: number
}
