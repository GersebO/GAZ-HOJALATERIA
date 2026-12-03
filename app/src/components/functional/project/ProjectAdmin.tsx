'use client'

import { useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/atoms/alert'
import { Button } from '@/components/ui/atoms/button'
import { Card, CardContent } from '@/components/ui/atoms/card'
import { Spinner } from '@/components/ui/atoms/spinner'
import { ProjectTable } from '@/components/ui/organisms/project-table'
import { CenteredLayout } from '@/components/ui/templates/centered-layout'
import { useProject } from '@/store/hooks/useProject.hook'
import { serviceName } from '@/config/services'
import { ProjectForm } from './ProjectForm'

export const ProjectAdmin: React.FC = () => {
  const { projectList, selectedProject, projectGetAll, projectRemove, projectSelect, isLoading, hasError, errorMessage } = useProject()
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    projectSelect(null)
    projectGetAll()
  }, [projectGetAll, projectSelect])

  const handleEdit = (id: string | null) => {
    projectSelect(projectList.find((p) => p.id === id) ?? null)
    setEditing(true)
  }

  const handleRemove = async (id: string) => {
    const name = projectList.find((p) => p.id === id)?.title
    if (window.confirm(`¿Quitar "${name}" de la galería?`)) await projectRemove(id)
  }

  return (
    <CenteredLayout
      title="Trabajos"
      description="Galería de la web: textos y fotos."
      action={!editing && <Button onClick={() => handleEdit(null)}>Nuevo trabajo</Button>}
    >
      {editing ? (
        <ProjectForm key={selectedProject?.id ?? 'new'} project={selectedProject} onClose={() => { setEditing(false); projectSelect(null) }} />
      ) : (
        <>
          {hasError && <Alert variant="destructive"><AlertDescription>{errorMessage}</AlertDescription></Alert>}
          {isLoading && projectList.length === 0 ? <Spinner /> : (
            <Card>
              <CardContent>
                <ProjectTable
                  rows={projectList.map((p) => ({ id: p.id, title: p.title, service: serviceName(p.service), sortOrder: p.sortOrder, isActive: p.isActive, imageCount: p.images.length }))}
                  onEdit={handleEdit}
                  onRemove={handleRemove}
                />
              </CardContent>
            </Card>
          )}
        </>
      )}
    </CenteredLayout>
  )
}
