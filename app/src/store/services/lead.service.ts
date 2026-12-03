import { api } from '@/utils/api'
import type { IDataResponse } from '@/store/interfaces/response.interface'
import type { ILead, ILeadCreatePayload, ILeadFilters, ILeadPage, ILeadReceipt, LeadStatus } from '@/store/interfaces/lead.interface'

export const leadService = {
  create: (payload: ILeadCreatePayload) => api.post<IDataResponse<ILeadReceipt>>('/leads/create', payload, { timeout: 15_000 }),
  getAll: (filters: ILeadFilters) => api.get<IDataResponse<ILeadPage>>('/leads/getAll', { params: filters }),
  updateStatus: (id: string, status: LeadStatus, note: string) =>
    api.post<IDataResponse<ILead>>(`/leads/updateStatus/${id}`, { status, note }),
  remove: (id: string) => api.delete<IDataResponse<{ id: string }>>(`/leads/remove/${id}`),
}
