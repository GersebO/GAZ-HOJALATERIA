import type { Metadata } from 'next'
import { PrivacyNotice } from '@/components/functional/landing/PrivacyNotice'

export const metadata: Metadata = { title: 'Aviso de privacidad | GAZ Hojalatería' }

export default function PrivacyPage() {
  return <PrivacyNotice />
}
