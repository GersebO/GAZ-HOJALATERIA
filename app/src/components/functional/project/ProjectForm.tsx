'use client'

import { useState } from 'react'
import { EntityForm, type FieldConfig } from '@/components/ui/organisms/entity-form'
import { ImageManager } from '@/components/ui/organisms/image-manager'
import { PROJECT_SERVICES } from '@/config/services'
import { useProject } from '@/store/hooks/useProject.hook'
import type { IProject } from '@/store/interfaces/project.interface'
import { assetUrl } from '@/utils/assets'
import { formToProject, projectToForm, type ProjectFormValues } from '@/utils/projectForm'

const FIELDS: FieldConfig[] = [
  { name: 'title', label: 'Título' },
  { name: 'service', label: 'Servicio', type: 'select', options: PROJECT_SERVICES.map((s) => ({ value: s.id, label: s.name })) },
  { name: 'material', label: 'Material' },
  { name: 'description', label: 'Descripción', type: 'textarea' },
  { name: 'sortOrder', label: 'Orden en el carrusel', type: 'number' },
  { name: 'isActive', label: 'Visible en la web', type: 'checkbox' },
]

interface ProjectFormProps {
  project: IProject | null   // null = nuevo
  onClose: () => void
}

export const ProjectForm: React.FC<ProjectFormProps> = ({ project, onClose }) => {
  const { projectUpsert, projectUploadImage, projectRemoveImage, isLoading, hasError, errorMessage, fieldErrors } = useProject()
  const [values, setValues] = useState<ProjectFormValues>(() => projectToForm(project))
  const [alt, setAlt] = useState('')

  const handleSubmit = async () => {
    // Al crear, el formulario se queda abierto para agregar las fotos
    if ((await projectUpsert(formToProject(values, project))) && project) onClose()
  }

  return (
    <div className="grid gap-8 rounded-xl bg-card p-4 @3xl/shell:grid-cols-2">
      <div className="space-y-4">
        <h2 className="font-bold">{project ? `Editar ${project.title}` : 'Nuevo trabajo'}</h2>
        <EntityForm
          fields={FIELDS}
          values={values}
          errors={{ ...fieldErrors, ...(fieldErrors.slug ? { title: 'Escribe un título con letras o números' } : {}) }}
          errorMessage={hasError ? errorMessage : undefined}
          isLoading={isLoading}
          onChange={(name, value) => setValues((current) => ({ ...current, [name]: value }))}
          onSubmit={handleSubmit}
          onCancel={onClose}
        />
      </div>
      {project ? (
        <ImageManager
          images={project.images.map((i) => ({ id: i.id, src: assetUrl(i.url), alt: i.alt }))}
          alt={alt}
          isLoading={isLoading}
          onAltChange={setAlt}
          onUpload={async (file) => { if (await projectUploadImage(project.id, file, alt)) setAlt('') }}
          onRemove={projectRemoveImage}
        />
      ) : (
        <p className="text-sm text-muted-foreground">Guarda el trabajo para agregarle fotos. La primera es la portada.</p>
      )}
    </div>
  )
}
