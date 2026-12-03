import type { LogoBrand } from '@/components/ui/atoms/logo'

export const brand: LogoBrand = { name: 'GAZ', tagline: 'Hojalatería' }

/** Datos de contacto confirmados en la especificación (RF-F10). */
export const business = {
  name: 'GAZ Hojalatería',
  address: 'Avenida Central 316, El Bosque, Santiago',
  phone: '+56 9 8278 2490',
  phoneNumber: '56982782490',
  instagramUrl: 'https://instagram.com/hojalateriagaz',
  instagramLabel: 'Instagram @hojalateriagaz',
} as const
