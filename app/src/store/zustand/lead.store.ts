import { create } from 'zustand'
import { leadService } from '@/store/services/lead.service'
import { parseApiError } from '@/utils/apiError'
import type { ILeadCreatePayload, ILeadFilters, ILeadPage, LeadStatus } from '@/store/interfaces/lead.interface'

interface LeadState {
  leadPage: ILeadPage | null
  filters: ILeadFilters
  isSent: boolean          // solo true cuando la API confirmó la solicitud (RF-F09)
  isLoading: boolean
  hasError: boolean
  errorMessage: string
  fieldErrors: Record<string, string>

  leadCreate: (payload: ILeadCreatePayload) => Promise<boolean>
  leadGetAll: (filters?: ILeadFilters) => Promise<void>
  leadUpdateStatus: (id: string, status: LeadStatus, note: string) => Promise<boolean>
  leadRemove: (id: string) => Promise<boolean>
  leadReset: () => void
}

const NO_ERROR = { hasError: false, errorMessage: '', fieldErrors: {} }

export const useLeadStore = create<LeadState>((set, get) => {
  const fail = (err: unknown, fallback: string) => {
    const { message, fieldErrors } = parseApiError(err, fallback)
    set({ isLoading: false, hasError: true, errorMessage: message, fieldErrors })
    return false
  }

  return {
    leadPage: null,
    filters: { page: 1 },
    isSent: false,
    isLoading: false,
    ...NO_ERROR,

    leadCreate: async (payload) => {
      if (get().isLoading) return false // evita solicitudes duplicadas (RF-F08)
      set({ isLoading: true, isSent: false, ...NO_ERROR })
      try {
        const { data } = await leadService.create(payload)
        if (!data?.success || !data.data?.id) throw new Error('respuesta sin confirmación')
        set({ isLoading: false, isSent: true })
        return true
      } catch (err) {
        return fail(err, 'No pudimos enviar tu solicitud')
      }
    },

    leadGetAll: async (filters) => {
      const next = filters ?? get().filters
      set({ filters: next, isLoading: true, ...NO_ERROR })
      try {
        const { data } = await leadService.getAll(next)
        set({ leadPage: data.data!, isLoading: false })
      } catch (err) {
        fail(err, 'No se pudo cargar las solicitudes')
      }
    },

    leadUpdateStatus: async (id, status, note) => {
      set({ isLoading: true, ...NO_ERROR })
      try {
        await leadService.updateStatus(id, status, note)
        await get().leadGetAll()
        return true
      } catch (err) {
        return fail(err, 'No se pudo guardar')
      }
    },

    leadRemove: async (id) => {
      set({ isLoading: true, ...NO_ERROR })
      try {
        await leadService.remove(id)
        await get().leadGetAll()
        return true
      } catch (err) {
        return fail(err, 'No se pudo eliminar')
      }
    },

    leadReset: () => set({ isSent: false, ...NO_ERROR }),
  }
})
