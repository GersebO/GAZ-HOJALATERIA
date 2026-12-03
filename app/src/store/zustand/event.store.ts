import { create } from 'zustand'
import { eventService } from '@/store/services/event.service'
import { parseApiError } from '@/utils/apiError'
import type { IEventRegisterPayload, IEventSummary } from '@/store/interfaces/event.interface'

interface EventState {
  summary: IEventSummary | null
  hasError: boolean
  errorMessage: string
  eventTrack: (payload: IEventRegisterPayload) => void
  eventGetSummary: () => Promise<void>
}

export const useEventStore = create<EventState>((set) => ({
  summary: null,
  hasError: false,
  errorMessage: '',
  // La medición nunca interrumpe a la persona: si falla, se ignora
  eventTrack: (payload) => {
    Promise.resolve(eventService.register(payload)).catch(() => undefined)
  },
  eventGetSummary: async () => {
    set({ hasError: false, errorMessage: '' })
    try {
      const { data } = await eventService.getSummary()
      set({ summary: data.data! })
    } catch (err) {
      set({ hasError: true, errorMessage: parseApiError(err, 'No se pudo cargar el resumen').message })
    }
  },
}))
