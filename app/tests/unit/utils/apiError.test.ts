import { AxiosError, type AxiosResponse } from 'axios'
import { describe, it, expect } from 'vitest'
import { parseApiError } from '@/utils/apiError'

const fail = (response?: Partial<AxiosResponse>) => new AxiosError('x', 'ERR', undefined, {}, response as AxiosResponse | undefined)

describe('parseApiError', () => {
  it('usa el mensaje del backend y los errores por campo', () => {
    const err = fail({ status: 400, data: { success: false, data: null, error: 'Datos de entrada inválidos', details: [{ field: 'phone', message: 'Celular inválido' }] } })
    expect(parseApiError(err)).toEqual({ message: 'Datos de entrada inválidos', fieldErrors: { phone: 'Celular inválido' } })
  })

  it('distingue la falta de conexión y los errores desconocidos', () => {
    expect(parseApiError(fail()).message).toBe('No se pudo conectar con el servidor')
    expect(parseApiError(new Error('x'), 'Falló').message).toBe('Falló')
  })
})
