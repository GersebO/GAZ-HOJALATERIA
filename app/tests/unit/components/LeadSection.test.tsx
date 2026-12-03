import { AxiosError, type AxiosResponse } from 'axios'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { LeadSection } from '@/components/functional/landing/LeadSection'
import { useLeadStore } from '@/store/zustand/lead.store'
import { api } from '@/utils/api'

const input = (label: RegExp) => screen.getByLabelText(label) as HTMLInputElement

async function fillAndSend() {
  const user = userEvent.setup()
  render(<LeadSection />)
  await user.type(input(/Nombre completo/), 'Ana Pérez')
  await user.type(input(/Teléfono/), '912345678')
  await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }))
}

describe('formulario de cotización', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(api.post).mockResolvedValue({ data: { success: true, data: { id: 'e' }, error: null } })
    useLeadStore.setState({ isLoading: false, isSent: false, hasError: false, errorMessage: '', fieldErrors: {} })
  })
  afterEach(cleanup)

  it('si la API falla conserva los datos, no muestra éxito y ofrece WhatsApp', async () => {
    vi.mocked(api.post).mockRejectedValue(new Error('caída'))
    await fillAndSend()
    expect(input(/Nombre completo/).value).toBe('Ana Pérez')
    expect(input(/Teléfono/).value).toBe('912345678')
    expect(screen.queryByText(/Recibimos tu solicitud/)).toBeNull()
    expect(screen.getByRole('link', { name: 'Enviar por WhatsApp' }).getAttribute('href')).toContain('wa.me/56982782490')
  })

  it('muestra en su campo el error que devuelve la API', async () => {
    vi.mocked(api.post).mockRejectedValue(new AxiosError('x', 'ERR', undefined, {}, {
      status: 400, data: { success: false, data: null, error: 'Datos de entrada inválidos', details: [{ field: 'phone', message: 'Celular rechazado' }] },
    } as AxiosResponse))
    await fillAndSend()
    expect(screen.getByText('Celular rechazado')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Enviar por WhatsApp' })).toBeNull()
  })

  it('con confirmación de la API muestra el éxito y limpia', async () => {
    await fillAndSend()
    expect(screen.getByText(/Recibimos tu solicitud/)).toBeTruthy()
    expect(input(/Nombre completo/).value).toBe('')
  })
})
