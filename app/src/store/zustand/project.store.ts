import { create } from 'zustand'
import { projectService } from '@/store/services/project.service'
import { parseApiError } from '@/utils/apiError'
import { fallbackProjects } from '@/data/fallbackProjects'
import type { IProject, IProjectUpsertPayload } from '@/store/interfaces/project.interface'

interface ProjectState {
  projectList: IProject[]
  selectedProject: IProject | null
  publicList: IProject[]
  isLoading: boolean
  hasError: boolean
  errorMessage: string
  fieldErrors: Record<string, string>

  projectGetPublic: () => Promise<void>
  projectGetAll: () => Promise<void>
  projectUpsert: (payload: IProjectUpsertPayload) => Promise<boolean>
  projectRemove: (id: string) => Promise<boolean>
  projectUploadImage: (projectId: string, file: File, alt: string) => Promise<boolean>
  projectRemoveImage: (imageId: string) => Promise<boolean>
  projectSelect: (item: IProject | null) => void
  projectClearError: () => void
}

const NO_ERROR = { hasError: false, errorMessage: '', fieldErrors: {} }

export const useProjectStore = create<ProjectState>((set, get) => {
  const fail = (err: unknown, fallback: string) => {
    const { message, fieldErrors } = parseApiError(err, fallback)
    set({ isLoading: false, hasError: true, errorMessage: message, fieldErrors })
    return false
  }

  return {
    projectList: [],
    selectedProject: null,
    publicList: fallbackProjects,
    isLoading: false,
    ...NO_ERROR,

    // Galería pública: si la API no responde se mantiene la copia incluida en la web
    projectGetPublic: async () => {
      try {
        const { data } = await projectService.getPublic()
        if (Array.isArray(data?.data)) set({ publicList: data.data })
      } catch {
        // se conserva la copia
      }
    },

    projectGetAll: async () => {
      set({ isLoading: true, ...NO_ERROR })
      try {
        const { data } = await projectService.getAllAdmin()
        set({ projectList: data.data!, isLoading: false })
      } catch (err) {
        fail(err, 'No se pudo cargar la lista')
      }
    },

    projectUpsert: async (payload) => {
      set({ isLoading: true, ...NO_ERROR })
      try {
        const { data } = await projectService.upsert(payload)
        set({ selectedProject: data.data! })
        await get().projectGetAll()
        return true
      } catch (err) {
        return fail(err, 'No se pudo guardar')
      }
    },

    projectRemove: async (id) => {
      set({ isLoading: true, ...NO_ERROR })
      try {
        const { data } = await projectService.remove(id)
        set({ projectList: data.data!, selectedProject: null, isLoading: false })
        return true
      } catch (err) {
        return fail(err, 'No se pudo eliminar')
      }
    },

    projectUploadImage: async (projectId, file, alt) => {
      set({ isLoading: true, ...NO_ERROR })
      try {
        const { data } = await projectService.uploadImage(projectId, file, alt)
        const updated = data.data!
        set((state) => ({
          selectedProject: updated,
          projectList: state.projectList.map((p) => (p.id === updated.id ? updated : p)),
          isLoading: false,
        }))
        return true
      } catch (err) {
        return fail(err, 'No se pudo subir la foto')
      }
    },

    projectRemoveImage: async (imageId) => {
      set({ isLoading: true, ...NO_ERROR })
      try {
        const { data } = await projectService.removeImage(imageId)
        const updated = data.data!
        set((state) => ({
          selectedProject: updated,
          projectList: state.projectList.map((p) => (p.id === updated.id ? updated : p)),
          isLoading: false,
        }))
        return true
      } catch (err) {
        return fail(err, 'No se pudo quitar la foto')
      }
    },

    projectSelect: (item) => set({ selectedProject: item, ...NO_ERROR }),
    projectClearError: () => set(NO_ERROR),
  }
})
