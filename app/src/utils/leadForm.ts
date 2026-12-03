import type { ILeadCreatePayload } from '@/store/interfaces/lead.interface'

export const EMPTY_LEAD: ILeadCreatePayload = { name: '', phone: '', service: 'general', message: '', website: '' }

/** Mismas reglas que api/src/schemas/lead.ts, para avisar sin esperar al servidor. */
export function validateLead(values: ILeadCreatePayload): Record<string, string> {
  const errors: Record<string, string> = {}
  const name = values.name.trim()
  if (name.length < 2 || name.length > 80) errors.name = 'Escribe tu nombre (2 a 80 caracteres).'
  if (!/^(\+?56)?9\d{8}$/.test(values.phone.replace(/[\s().-]/g, ''))) errors.phone = 'Escribe un celular chileno, ej: +56 9 1234 5678.'
  if (values.message.trim().length > 1000) errors.message = 'Máximo 1.000 caracteres.'
  return errors
}
