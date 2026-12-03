// Sincronizar con: api/src/interfaces/models/event.ts y api/src/schemas/event.ts
export type EventType = 'whatsapp_click' | 'form_submit' | 'detail_open'
export type EventOrigin = 'hero' | 'service' | 'project' | 'form' | 'floating' | 'footer'

export interface IEventRegisterPayload {
  type: EventType
  origin: EventOrigin
  slug: string | null
}

export interface IEventSummary {
  from: string
  to: string
  whatsappClicks: number
  formSubmits: number
  detailOpens: number
}
