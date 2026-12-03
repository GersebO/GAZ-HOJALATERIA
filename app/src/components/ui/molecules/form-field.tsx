import { Label } from '@/components/ui/atoms/label'

interface FormFieldProps {
  /** id del control que va como hijo */
  id: string
  /** Rótulo visible */
  label: string
  /** Error del campo */
  error?: string
  /** Ayuda breve */
  hint?: string
  children: React.ReactNode
}

export function FormField({ id, label, error, hint, children }: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
