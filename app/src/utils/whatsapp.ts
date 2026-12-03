import { business } from '@/config/brand'

/** Mensajes de WhatsApp según el origen (especificación, "Mensajes de WhatsApp"). */
export type WhatsappMessage =
  | { origin: 'hero' | 'floating' | 'footer' }
  | { origin: 'service'; service: string }
  | { origin: 'project'; title: string }
  | { origin: 'form'; name: string; phone: string; service: string; message: string }

export function whatsappText(message: WhatsappMessage): string {
  switch (message.origin) {
    case 'service':
      return `Hola, me gustaría cotizar ${message.service}`
    case 'project':
      return `Hola, vi el trabajo "${message.title}" en la web y quiero cotizar algo similar`
    case 'form':
      return `Hola, quiero una cotización.\nNombre: ${message.name.trim()}\nTeléfono: ${message.phone.trim()}\nServicio: ${message.service}\nDetalles: ${message.message.trim() || '-'}`
    default:
      return 'Hola, me gustaría cotizar un proyecto'
  }
}

export function whatsappUrl(message: WhatsappMessage): string {
  return `https://wa.me/${business.phoneNumber}?text=${encodeURIComponent(whatsappText(message))}`
}
