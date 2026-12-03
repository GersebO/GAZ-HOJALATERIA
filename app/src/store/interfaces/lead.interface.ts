// Sincronizar con: api/src/interfaces/models/lead.ts y api/src/schemas/lead.ts
export type LeadService = 'ductos-canaletas' | 'campanas-parrillas' | 'forros-coronaciones' | 'gabinetes-lucarnas' | 'general'
export type LeadStatus = 'nuevo' | 'contactado' | 'cotizado' | 'ganado' | 'perdido'

export interface ILead {
  id: string
  name: string
  phone: string
  service: LeadService
  message: string
  status: LeadStatus
  note: string
  notifyStatus: 'pending' | 'sent'
  notifyAttempts: number
  notifiedAt: string | null
  createdAt: string
  updatedAt: string | null
}

export interface ILeadCreatePayload {
  name: string
  phone: string
  service: LeadService
  message: string
  website: string
}

export type ILeadReceipt = Pick<ILead, 'id' | 'status' | 'createdAt'>

export interface ILeadFilters {
  status?: LeadStatus
  service?: LeadService
  from?: string
  to?: string
  page?: number
}

export interface ILeadPage {
  items: ILead[]
  total: number
  page: number
  pageSize: number
}
