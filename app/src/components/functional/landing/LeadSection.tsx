'use client'

import { useState } from 'react'
import { LeadForm } from '@/components/ui/organisms/lead-form'
import { LEAD_SERVICE_OPTIONS, serviceName } from '@/config/services'
import { useEvent } from '@/store/hooks/useEvent.hook'
import { useLead } from '@/store/hooks/useLead.hook'
import type { ILeadCreatePayload } from '@/store/interfaces/lead.interface'
import { EMPTY_LEAD, validateLead } from '@/utils/leadForm'
import { whatsappUrl } from '@/utils/whatsapp'

export const LeadSection: React.FC = () => {
  const { leadCreate, leadReset, isSent, isLoading, hasError, errorMessage, fieldErrors } = useLead()
  const { eventTrack } = useEvent()
  const [values, setValues] = useState<ILeadCreatePayload>(EMPTY_LEAD)
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({})

  const handleSubmit = async () => {
    const errors = validateLead(values)
    setLocalErrors(errors)
    const first = Object.keys(errors)[0]
    if (first) {
      leadReset()
      document.getElementById(first)?.focus()
      return
    }
    // Solo se limpia el formulario si la API confirmó: ante una falla los datos se conservan
    if (await leadCreate(values)) {
      eventTrack({ type: 'form_submit', origin: 'form', slug: null })
      setValues(EMPTY_LEAD)
    }
  }

  // Falla sin error de campo (API caída, límite, error interno): se ofrece WhatsApp
  const offerWhatsapp = hasError && Object.keys(fieldErrors).length === 0

  return (
    <LeadForm
      values={values}
      serviceOptions={LEAD_SERVICE_OPTIONS}
      errors={{ ...fieldErrors, ...localErrors }}
      errorMessage={hasError ? `${errorMessage.replace(/\.$/, '')}. Tus datos siguen en el formulario.` : undefined}
      fallback={offerWhatsapp ? {
        href: whatsappUrl({ origin: 'form', name: values.name, phone: values.phone, service: serviceName(values.service), message: values.message }),
        onClick: () => eventTrack({ type: 'whatsapp_click', origin: 'form', slug: null }),
      } : undefined}
      isSent={isSent}
      isSending={isLoading}
      privacyHref="/privacidad"
      onChange={(name, value) => {
        setValues((current) => ({ ...current, [name]: value }))
        setLocalErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== name)))
        if (isSent) leadReset()
      }}
      onSubmit={handleSubmit}
    />
  )
}
