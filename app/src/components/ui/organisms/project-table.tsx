import { Badge } from '@/components/ui/atoms/badge'
import { Button } from '@/components/ui/atoms/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/atoms/table'

export interface ProjectRow {
  id: string
  title: string
  service: string
  sortOrder: number
  isActive: boolean
  imageCount: number
}

interface ProjectTableProps {
  /** Filas */
  rows: ProjectRow[]
  /** Editar */
  onEdit: (id: string) => void
  /** Eliminar */
  onRemove: (id: string) => void
}

export function ProjectTable({ rows, onEdit, onRemove }: ProjectTableProps) {
  if (rows.length === 0) return <p className="text-muted-foreground">Todavía no hay trabajos.</p>
  return (
    <Table>
      <TableHeader>
        <TableRow><TableHead>Orden</TableHead><TableHead>Trabajo</TableHead><TableHead>Fotos</TableHead><TableHead>Estado</TableHead><TableHead className="text-right">Acciones</TableHead></TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>{row.sortOrder}</TableCell>
            <TableCell><span className="font-semibold">{row.title}</span><span className="block text-xs text-muted-foreground">{row.service}</span></TableCell>
            <TableCell>{row.imageCount}</TableCell>
            <TableCell><Badge variant={row.isActive ? 'default' : 'secondary'}>{row.isActive ? 'Visible' : 'Oculto'}</Badge></TableCell>
            <TableCell className="space-x-2 text-right">
              <Button variant="outline" size="sm" onClick={() => onEdit(row.id)} aria-label={`Editar ${row.title}`}>Editar</Button>
              <Button variant="destructive" size="sm" onClick={() => onRemove(row.id)} aria-label={`Quitar ${row.title}`}>Quitar</Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
