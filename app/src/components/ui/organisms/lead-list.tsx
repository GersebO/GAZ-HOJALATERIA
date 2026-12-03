'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/atoms/badge'
import { Button } from '@/components/ui/atoms/button'
import { Card, CardContent } from '@/components/ui/atoms/card'
import { Select } from '@/components/ui/atoms/select'
import { Textarea } from '@/components/ui/atoms/textarea'

export interface LeadCardData {
  id: string
  name: string
  phone: string
  whatsappHref: string
  service: string
  message: string
  status: string
  note: string
  date: string
  isNotified: boolean
}

interface LeadListProps {
  /** Solicitudes de la página actual */
  leads: LeadCardData[]
  /** Estados disponibles */
  statusOptions: { value: string; label: string }[]
  /** Guardando */
  isLoading?: boolean
  /** Guardar estado y nota */
  onSave: (id: string, status: string, note: string) => void
  /** Eliminar */
  onRemove: (id: string) => void
}

function LeadCard({ lead, statusOptions, isLoading, onSave, onRemove }: Omit<LeadListProps, 'leads'> & { lead: LeadCardData }) {
  const [status, setStatus] = useState(lead.status)
  const [note, setNote] = useState(lead.note)
  return (
    <Card data-slot="lead-card">
      <CardContent className="grid gap-4 @2xl/leads:grid-cols-2">
        <div className="min-w-0 space-y-1.5 text-sm">
          <h2 className="text-lg font-bold break-words">{lead.name}</h2>
          <p><a href={lead.whatsappHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-whatsapp underline">{lead.phone}</a></p>
          <p className="text-muted-foreground">{lead.service} · {lead.date}</p>
          <p className="break-words whitespace-pre-wrap">{lead.message || 'Sin detalles.'}</p>
          <Badge variant={lead.isNotified ? 'secondary' : 'outline'}>{lead.isNotified ? 'Correo enviado' : 'Correo pendiente'}</Badge>
        </div>
        <div className="space-y-2">
          <Select aria-label={`Estado de ${lead.name}`} options={statusOptions} value={status} onChange={(e) => setStatus(e.target.value)} />
          <Textarea aria-label={`Nota sobre ${lead.name}`} placeholder="Nota interna" maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            <Button variant="brand" disabled={isLoading || (status === lead.status && note === lead.note)} onClick={() => onSave(lead.id, status, note)}>Guardar</Button>
            <Button variant="destructive" disabled={isLoading} onClick={() => onRemove(lead.id)}>Eliminar datos</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function LeadList({ leads, ...actions }: LeadListProps) {
  if (leads.length === 0) return <p className="text-muted-foreground">No hay solicitudes con estos filtros.</p>
  return (
    <ul className="@container/leads space-y-3">
      {/* key con los valores guardados: tras recargar, la tarjeta toma lo que dice la base */}
      {leads.map((lead) => <li key={`${lead.id}-${lead.status}-${lead.note}`}><LeadCard lead={lead} {...actions} /></li>)}
    </ul>
  )
}
