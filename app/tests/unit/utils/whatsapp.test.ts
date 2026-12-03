import { describe, it, expect } from 'vitest'
import { whatsappText, whatsappUrl } from '@/utils/whatsapp'
import { validateLead, EMPTY_LEAD } from '@/utils/leadForm'
import { formToProject, projectToForm } from '@/utils/projectForm'
import { safeNext } from '@/utils/safeNext'

describe('mensajes de WhatsApp', () => {
  it.each([
    [{ origin: 'hero' as const }, 'Hola, me gustaría cotizar un proyecto'],
    [{ origin: 'service' as const, service: 'Ductos y Canaletas' }, 'Hola, me gustaría cotizar Ductos y Canaletas'],
    [{ origin: 'project' as const, title: 'Gabinete' }, 'Hola, vi el trabajo "Gabinete" en la web y quiero cotizar algo similar'],
  ])('%o', (message, text) => {
    expect(whatsappText(message)).toBe(text)
  })

  it('usa el número del negocio y lleva los datos del formulario', () => {
    const url = new URL(whatsappUrl({ origin: 'form', name: 'Ana', phone: '912345678', service: 'General', message: '' }))
    expect(url.origin + url.pathname).toBe('https://wa.me/56982782490')
    expect(url.searchParams.get('text')).toContain('Nombre: Ana\nTeléfono: 912345678')
  })
})

describe('formularios', () => {
  it('valida nombre, teléfono y largo del mensaje', () => {
    expect(Object.keys(validateLead({ ...EMPTY_LEAD, name: 'A', phone: '223456789', message: 'x'.repeat(1001) }))).toEqual(['name', 'phone', 'message'])
    expect(validateLead({ ...EMPTY_LEAD, name: 'Ana', phone: '+56 9 1234 5678' })).toEqual({})
  })

  it('genera el identificador al crear y lo conserva al editar', () => {
    expect(formToProject({ ...projectToForm(null), title: 'Campana Ñuñoa XL' }, null).slug).toBe('campana-nunoa-xl')
    const current = { id: '1', slug: 'viejo', service: 'ductos-canaletas' as const, title: 'a', material: '', description: '', images: [], isActive: true, sortOrder: 1, createdAt: '', updatedAt: null }
    expect(formToProject({ ...projectToForm(current), title: 'Nuevo' }, current).slug).toBe('viejo')
  })

  it('solo redirige a rutas internas', () => {
    expect(safeNext('//malo.cl')).toBe('/leads')
    expect(safeNext('/projects')).toBe('/projects')
  })
})
