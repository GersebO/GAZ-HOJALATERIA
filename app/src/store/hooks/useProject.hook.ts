import { useProjectStore } from '@/store/zustand/project.store'

export const useProject = () => {
  const publicList = useProjectStore((s) => s.publicList)
  const projectList = useProjectStore((s) => s.projectList)
  const selectedProject = useProjectStore((s) => s.selectedProject)
  const isLoading = useProjectStore((s) => s.isLoading)
  const hasError = useProjectStore((s) => s.hasError)
  const errorMessage = useProjectStore((s) => s.errorMessage)
  const fieldErrors = useProjectStore((s) => s.fieldErrors)
  const projectGetPublic = useProjectStore((s) => s.projectGetPublic)
  const projectGetAll = useProjectStore((s) => s.projectGetAll)
  const projectUpsert = useProjectStore((s) => s.projectUpsert)
  const projectRemove = useProjectStore((s) => s.projectRemove)
  const projectUploadImage = useProjectStore((s) => s.projectUploadImage)
  const projectRemoveImage = useProjectStore((s) => s.projectRemoveImage)
  const projectSelect = useProjectStore((s) => s.projectSelect)
  const projectClearError = useProjectStore((s) => s.projectClearError)

  return { publicList, projectList, selectedProject, isLoading, hasError, errorMessage, fieldErrors, projectGetPublic, projectGetAll, projectUpsert, projectRemove, projectUploadImage, projectRemoveImage, projectSelect, projectClearError }
}
