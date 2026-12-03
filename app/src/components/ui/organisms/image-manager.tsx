import { Button } from '@/components/ui/atoms/button'
import { Input } from '@/components/ui/atoms/input'
import { ProjectImage } from '@/components/ui/atoms/project-image'
import { FormField } from '@/components/ui/molecules/form-field'

interface ImageManagerProps {
  /** Fotos actuales */
  images: { id: string; src: string; alt: string }[]
  /** Descripción de la próxima foto */
  alt: string
  /** Subiendo o quitando */
  isLoading?: boolean
  /** Cambio de la descripción */
  onAltChange: (alt: string) => void
  /** Subir una foto */
  onUpload: (file: File) => void
  /** Eliminar */
  onRemove: (id: string) => void
}

export function ImageManager({ images, alt, isLoading, onAltChange, onUpload, onRemove }: ImageManagerProps) {
  return (
    <section className="space-y-3">
      <h3 className="font-semibold">Fotos</h3>
      {images.length === 0 && <p className="text-sm text-muted-foreground">Sin fotos: la web muestra «Foto pendiente».</p>}
      <ul className="grid grid-cols-2 gap-3">
        {images.map((image) => (
          <li key={image.id} className="space-y-1">
            <ProjectImage src={image.src} alt={image.alt || 'Foto del trabajo'} className="rounded-lg" />
            <Button variant="destructive" size="sm" disabled={isLoading} onClick={() => onRemove(image.id)}>Quitar</Button>
          </li>
        ))}
      </ul>
      <FormField id="image-alt" label="Descripción de la foto" hint="Ej.: Vista frontal">
        <Input id="image-alt" value={alt} onChange={(e) => onAltChange(e.target.value)} />
      </FormField>
      <FormField id="image-file" label="Agregar foto" hint="JPG, PNG o WebP, máximo 5 MB">
        <Input
          id="image-file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={isLoading}
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) onUpload(file)
            e.target.value = ''
          }}
        />
      </FormField>
    </section>
  )
}
