import { api } from '@/utils/api'
import type { IDataResponse } from '@/store/interfaces/response.interface'
import type { IProject, IProjectUpsertPayload } from '@/store/interfaces/project.interface'

export const projectService = {
  getPublic: () => api.get<IDataResponse<IProject[]>>('/projects/getAll', { timeout: 6000 }),
  getAllAdmin: () => api.get<IDataResponse<IProject[]>>('/projects/getAllAdmin'),
  upsert: (payload: IProjectUpsertPayload) => api.post<IDataResponse<IProject>>('/projects/upsert', payload),
  remove: (id: string) => api.delete<IDataResponse<IProject[]>>(`/projects/remove/${id}`),
  uploadImage: (projectId: string, file: File, alt: string) => {
    const form = new FormData()
    form.append('image', file)
    form.append('alt', alt)
    return api.post<IDataResponse<IProject>>(`/projects/uploadImage/${projectId}`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  removeImage: (imageId: string) => api.delete<IDataResponse<IProject>>(`/projects/removeImage/${imageId}`),
}
