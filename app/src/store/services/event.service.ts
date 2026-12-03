import { api } from '@/utils/api'
import type { IDataResponse } from '@/store/interfaces/response.interface'
import type { IEventRegisterPayload, IEventSummary } from '@/store/interfaces/event.interface'

export const eventService = {
  register: (payload: IEventRegisterPayload) => api.post<IDataResponse<{ id: string }>>('/events/register', payload),
  getSummary: () => api.get<IDataResponse<IEventSummary>>('/events/getSummary'),
}
