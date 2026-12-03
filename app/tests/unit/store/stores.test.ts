import { describe, it, expect, vi, beforeEach } from 'vitest'
import { api } from '@/utils/api'
import { useLeadStore } from '@/store/zustand/lead.store'
import { useProjectStore } from '@/store/zustand/project.store'
import { useEventStore } from '@/store/zustand/event.store'
import { EMPTY_LEAD } from '@/utils/leadForm'

const ok = (data: unknown) => ({ data: { success: true, data, error: null } })

describe('stores', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    useLeadStore.setState({ isLoading: false, isSent: false, hasError: false, errorMessage: '', fieldErrors: {} })
  })

  it('marca éxito solo si la API confirma', async () => {
    vi.mocked(api.post).mockResolvedValue(ok({ id: 'l1' }))
    expect(await useLeadStore.getState().leadCreate(EMPTY_LEAD)).toBe(true)
    expect(useLeadStore.getState().isSent).toBe(true)
  })

  it.each([
    ['la API falla', () => vi.mocked(api.post).mockRejectedValue(new Error('caída'))],
    ['la respuesta no confirma', () => vi.mocked(api.post).mockResolvedValue({ data: '<html>' })],
  ])('sin éxito cuando %s', async (_name, arrange) => {
    arrange()
    expect(await useLeadStore.getState().leadCreate(EMPTY_LEAD)).toBe(false)
    expect(useLeadStore.getState()).toMatchObject({ isSent: false, hasError: true })
  })

  it('no envía dos veces mientras está enviando', async () => {
    vi.mocked(api.post).mockResolvedValue(ok({ id: 'l1' }))
    const first = useLeadStore.getState().leadCreate(EMPTY_LEAD)
    expect(await useLeadStore.getState().leadCreate(EMPTY_LEAD)).toBe(false)
    await first
    expect(api.post).toHaveBeenCalledTimes(1)
  })

  it('administra solicitudes', async () => {
    vi.mocked(api.get).mockResolvedValue(ok({ items: [], total: 0, page: 1, pageSize: 20 }))
    vi.mocked(api.post).mockResolvedValue(ok({}))
    vi.mocked(api.delete).mockResolvedValue(ok({ id: '1' }))
    await useLeadStore.getState().leadGetAll({ status: 'nuevo' })
    expect(await useLeadStore.getState().leadUpdateStatus('1', 'ganado', '')).toBe(true)
    expect(await useLeadStore.getState().leadRemove('1')).toBe(true)
    expect(api.get).toHaveBeenLastCalledWith('/leads/getAll', { params: { status: 'nuevo' } })
    vi.mocked(api.delete).mockRejectedValue(new Error('x'))
    expect(await useLeadStore.getState().leadRemove('1')).toBe(false)
  })

  it('la galería conserva la copia si la API no responde', async () => {
    const before = useProjectStore.getState().publicList
    vi.mocked(api.get).mockRejectedValue(new Error('caída'))
    await useProjectStore.getState().projectGetPublic()
    expect(useProjectStore.getState().publicList).toBe(before)
    expect(before).toHaveLength(4)
  })

  it('administra trabajos y fotos', async () => {
    const project = { id: '1', title: 'a' }
    vi.mocked(api.get).mockResolvedValue(ok([project]))
    vi.mocked(api.post).mockResolvedValue(ok(project))
    vi.mocked(api.delete).mockResolvedValue(ok(project))
    const s = () => useProjectStore.getState()
    await s().projectGetPublic()
    await s().projectGetAll()
    expect(await s().projectUpsert({ slug: 'a', service: 'ductos-canaletas', title: 'a', material: '', description: '', isActive: true, sortOrder: 0 })).toBe(true)
    expect(await s().projectUploadImage('1', new File(['x'], 'a.jpg'), '')).toBe(true)
    expect(await s().projectRemoveImage('2')).toBe(true)
    vi.mocked(api.delete).mockResolvedValue(ok([]))
    expect(await s().projectRemove('1')).toBe(true)
    vi.mocked(api.post).mockRejectedValue(new Error('x'))
    expect(await s().projectUpsert({ slug: '', service: 'ductos-canaletas', title: '', material: '', description: '', isActive: true, sortOrder: 0 })).toBe(false)
    s().projectSelect(null); s().projectClearError()
  })

  it('la medición ignora fallas', async () => {
    vi.mocked(api.post).mockRejectedValue(new Error('x'))
    expect(() => useEventStore.getState().eventTrack({ type: 'form_submit', origin: 'form', slug: null })).not.toThrow()
    vi.mocked(api.get).mockResolvedValue(ok({ whatsappClicks: 1 }))
    await useEventStore.getState().eventGetSummary()
    expect(useEventStore.getState().summary).toMatchObject({ whatsappClicks: 1 })
  })
})
