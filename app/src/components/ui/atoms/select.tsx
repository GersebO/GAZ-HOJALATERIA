import { cn } from '@/lib/utils'

interface SelectProps extends React.ComponentProps<'select'> {
  /** Opciones en orden */
  options: { value: string; label: string }[]
}

/** Lista desplegable nativa: funciona con teclado y en celular sin código extra. */
export function Select({ options, className, ...props }: SelectProps) {
  return (
    <select data-slot="select" className={cn('min-h-10 w-full rounded-lg border border-input bg-secondary px-3 text-sm text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50', className)} {...props}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}
