'use client'

import { useEffect } from 'react'
import { Alert, AlertDescription } from '@/components/ui/atoms/alert'
import { Button } from '@/components/ui/atoms/button'
import { Select } from '@/components/ui/atoms/select'
import { Input } from '@/components/ui/atoms/input'
import { Spinner } from '@/components/ui/atoms/spinner'
import { LeadList } from '@/components/ui/organisms/lead-list'
import { StatsSummary } from '@/components/ui/organisms/stats-summary'
import { CenteredLayout } from '@/components/ui/templates/centered-layout'
import { LEAD_SERVICE_OPTIONS, serviceName } from '@/config/services'
import { useEvent } from '@/store/hooks/useEvent.hook'
import { useLead } from '@/store/hooks/useLead.hook'
import type { ILeadFilters, LeadService, LeadStatus } from '@/store/interfaces/lead.interface'
import { formatDateTime } from '@/utils/date'

const STATUS_OPTIONS = [
  { value: 'nuevo', label: 'Nuevo' }, { value: 'contactado', label: 'Contactado' }, { value: 'cotizado', label: 'Cotizado' },
  { value: 'ganado', label: 'Ganado' }, { value: 'perdido', label: 'Perdido' },
]

export const LeadAdmin: React.FC = () => {
  const { leadPage, filters, leadGetAll, leadUpdateStatus, leadRemove, isLoading, hasError, errorMessage } = useLead()
  const { summary, eventGetSummary } = useEvent()

  useEffect(() => {
    leadGetAll()
    eventGetSummary()
  }, [leadGetAll, eventGetSummary])

  const filter = (change: Partial<ILeadFilters>) => leadGetAll({ ...filters, page: 1, ...change })
  const page = leadPage?.page ?? 1
  const pages = leadPage ? Math.max(1, Math.ceil(leadPage.total / leadPage.pageSize)) : 1

  const handleRemove = async (id: string) => {
    if (window.confirm('Se borrarán los datos personales de esta solicitud. No se puede deshacer.')) await leadRemove(id)
  }

  return (
    <CenteredLayout title="Solicitudes" description="Cotizaciones recibidas desde la web." action={<Button variant="outline" onClick={() => leadGetAll()}>Actualizar</Button>}>
      {summary && (
        <section aria-label="Visitas de los últimos 30 días" className="space-y-2">
          <p className="text-sm text-muted-foreground">Últimos 30 días</p>
          <StatsSummary items={[{ label: 'Clics a WhatsApp', value: summary.whatsappClicks }, { label: 'Formularios', value: summary.formSubmits }, { label: 'Trabajos vistos', value: summary.detailOpens }]} />
        </section>
      )}
      <div className="grid grid-cols-2 gap-2 @3xl/shell:grid-cols-4">
        <Select aria-label="Filtrar por estado" value={filters.status ?? ''} options={[{ value: '', label: 'Todos los estados' }, ...STATUS_OPTIONS]} onChange={(e) => filter({ status: (e.target.value || undefined) as LeadStatus | undefined })} />
        <Select aria-label="Filtrar por servicio" value={filters.service ?? ''} options={[{ value: '', label: 'Todos los servicios' }, ...LEAD_SERVICE_OPTIONS]} onChange={(e) => filter({ service: (e.target.value || undefined) as LeadService | undefined })} />
        <Input aria-label="Desde" type="date" className="h-10" value={filters.from ?? ''} onChange={(e) => filter({ from: e.target.value || undefined })} />
        <Input aria-label="Hasta" type="date" className="h-10" value={filters.to ?? ''} onChange={(e) => filter({ to: e.target.value || undefined })} />
      </div>
      {hasError && <Alert variant="destructive"><AlertDescription>{errorMessage}</AlertDescription></Alert>}
      {!leadPage ? (isLoading && <Spinner />) : (
        <>
          <LeadList
            leads={leadPage.items.map((l) => ({
              id: l.id, name: l.name, phone: l.phone, whatsappHref: `https://wa.me/${l.phone.replace('+', '')}`,
              service: serviceName(l.service), message: l.message, status: l.status, note: l.note,
              date: formatDateTime(l.createdAt), isNotified: l.notifyStatus === 'sent',
            }))}
            statusOptions={STATUS_OPTIONS}
            isLoading={isLoading}
            onSave={(id, status, note) => leadUpdateStatus(id, status as LeadStatus, note)}
            onRemove={handleRemove}
          />
          <nav aria-label="Páginas" className="flex items-center justify-between gap-3 text-sm">
            <Button variant="outline" disabled={page <= 1 || isLoading} onClick={() => filter({ page: page - 1 })}>Anterior</Button>
            <span>Página {page} de {pages} · {leadPage.total} solicitudes</span>
            <Button variant="outline" disabled={page >= pages || isLoading} onClick={() => filter({ page: page + 1 })}>Siguiente</Button>
          </nav>
        </>
      )}
    </CenteredLayout>
  )
}
