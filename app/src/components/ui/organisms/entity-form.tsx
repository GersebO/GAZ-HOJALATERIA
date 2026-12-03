import { Alert, AlertDescription } from '@/components/ui/atoms/alert'
import { Button } from '@/components/ui/atoms/button'
import { Checkbox } from '@/components/ui/atoms/checkbox'
import { Input } from '@/components/ui/atoms/input'
import { Label } from '@/components/ui/atoms/label'
import { Textarea } from '@/components/ui/atoms/textarea'
import { Select } from '@/components/ui/atoms/select'
import { FormField } from '@/components/ui/molecules/form-field'
import { cn } from '@/lib/utils'

export interface FieldConfig {
  name: string
  label: string
  type?: 'text' | 'number' | 'textarea' | 'checkbox' | 'datetime-local' | 'select'
  /** Opciones cuando type es select */
  options?: { value: string; label: string }[]
  hint?: string
  /** Con dos columnas, ocupa media fila (por defecto, la fila completa) */
  half?: boolean
}

export type FormValues = Record<string, string | boolean>

interface EntityFormProps {
  /** Campos en orden */
  fields: FieldConfig[]
  /** Valores actuales */
  values: FormValues
  /** Errores por campo */
  errors: Record<string, string>
  /** Error general */
  errorMessage?: string
  /** Aviso de éxito */
  successMessage?: string
  /** Guardando */
  isLoading?: boolean
  /** Cambio de un campo */
  onChange: (name: string, value: string | boolean) => void
  /** Envío */
  onSubmit: () => void
  /** Cancelar; sin él no se muestra el botón */
  onCancel?: () => void
}

/** Formulario de varios campos: para editar un registro. */
export function EntityForm({ fields, values, errors, errorMessage, successMessage, isLoading, onChange, onSubmit, onCancel }: EntityFormProps) {
  return (
    <form noValidate className="@container/form space-y-5" onSubmit={(e) => { e.preventDefault(); onSubmit() }}>
      <div className="grid gap-x-5 gap-y-4 @xl/form:grid-cols-2">
        {fields.map(({ name, label, type = 'text', hint, half, options = [] }) =>
          type === 'checkbox' ? (
            <div key={name} className="flex items-center gap-2 @xl/form:col-span-2">
              <Checkbox id={name} checked={values[name] === true} onCheckedChange={(checked) => onChange(name, checked === true)} />
              <Label htmlFor={name}>{label}</Label>
            </div>
          ) : (
            <div key={name} data-field={name} className={cn('min-w-0', !half && '@xl/form:col-span-2')}>
              <FormField id={name} label={label} hint={hint} error={errors[name]}>
                {type === 'select' ? (
                  <Select id={name} options={options} value={String(values[name] ?? '')} onChange={(e) => onChange(name, e.target.value)} />
                ) : type === 'textarea' ? (
                  <Textarea id={name} value={String(values[name] ?? '')} onChange={(e) => onChange(name, e.target.value)} />
                ) : (
                  <Input id={name} type={type} inputMode={type === 'number' ? 'numeric' : undefined} value={String(values[name] ?? '')} onChange={(e) => onChange(name, e.target.value)} />
                )}
              </FormField>
            </div>
          ),
        )}
      </div>
      {errorMessage && <Alert variant="destructive"><AlertDescription>{errorMessage}</AlertDescription></Alert>}
      {successMessage && <Alert><AlertDescription>{successMessage}</AlertDescription></Alert>}
      <div className="flex gap-2">
        <Button type="submit" disabled={isLoading}>{isLoading ? 'Guardando...' : 'Guardar'}</Button>
        {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>}
      </div>
    </form>
  )
}
