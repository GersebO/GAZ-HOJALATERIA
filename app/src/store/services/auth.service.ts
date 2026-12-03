// src/store/services/auth.service.ts
import { api, refreshAccessToken } from '@/utils/api'
import { IDataResponse } from '@/store/interfaces/response.interface'
import { ILoginPayload, IAuthUser } from '@/store/interfaces/auth.interface'

export const authService = {
  login: (payload: ILoginPayload) =>
    api.post<IDataResponse<{ accessToken: string }>>('/auth/login', payload),

  // Usa la cookie httpOnly. Comparte la promesa con el interceptor: nunca dos refresh a la vez.
  refresh: (): Promise<string> => refreshAccessToken(),

  logout: () =>
    api.post<IDataResponse<{ message: string }>>('/auth/logout'),

  me: () =>
    api.get<IDataResponse<IAuthUser>>('/auth/me'),
}
