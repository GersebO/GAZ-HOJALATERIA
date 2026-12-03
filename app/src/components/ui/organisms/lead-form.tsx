import Link from 'next/link'
import { Alert, AlertDescription } from '@/components/ui/atoms/alert'
import { Button } from '@/components/ui/atoms/button'
import { Input } from '@/components/ui/atoms/input'
import { Select } from '@/components/ui/atoms/select'
import { Textarea } from '@/components/ui/atoms/textarea'
import { FormField } from '@/components/ui/molecules/form-field'
import { WhatsappButton, type WhatsappAction } from '@/components/ui/molecules/whatsapp-button'

export type LeadFormValues = { name: string; phone: string; service: string; message: string; website: string }

interface LeadFormProps {
  /** Valores actuales */
  values: LeadFormValues
  /** Servicios disponibles */
  serviceOptions: { value: string; label: string }[]
  /** Errores por campo */
  errors: Record<string, string>
  /** Falla de envío; los datos se conservan */
  errorMessage?: string
  /** WhatsApp con los datos escritos, ofrecido cuando el envío falla */
  fallback?: WhatsappAction
  /** La API confirmó la solicitud */
  isSent?: boolean
  /** Enviando: el botón queda deshabilitado */
  isSending?: boolean
  /** Ruta del aviso de privacidad */
  privacyHref: string
  /** Cambio de un campo */
  onChange: (name: keyof LeadFormValues, value: string) => void
  /** Envío */
  onSubmit: () => void
}

export function LeadForm({ values, serviceOptions, errors, errorMessage, fallback, isSent, isSending, privacyHref, onChange, onSubmit }: LeadFormProps) {
  const invalid = (name: string) => (errors[name] ? true : undefined)
  return (
    <section id="contacto" className="px-4 py-16">
      <h2 className="mb-10 text-center text-3xl font-black uppercase text-white @3xl/landing:text-5xl">¿Tienes un <span className="text-brand">proyecto?</span></h2>
      <form noValidate onSubmit={(e) => { e.preventDefault(); onSubmit() }} className="relative mx-auto grid max-w-2xl gap-4 overflow-hidden rounded-2xl border bg-card p-5 @xl/landing:p-8">
        <FormField id="name" label="Nombre completo *" error={errors.name}>
          <Input id="name" className="h-11" autoComplete="name" maxLength={80} value={values.name} aria-invalid={invalid('name')} onChange={(e) => onChange('name', e.target.value)} />
        </FormField>
        <FormField id="phone" label="Teléfono / WhatsApp *" error={errors.phone}>
          <Input id="phone" className="h-11" type="tel" autoComplete="tel" placeholder="+56 9 1234 5678" value={values.phone} aria-invalid={invalid('phone')} onChange={(e) => onChange('phone', e.target.value)} />
        </FormField>
        <FormField id="service" label="Servicio de interés" error={errors.service}>
          <Select id="service" className="min-h-11" options={serviceOptions} value={values.service} onChange={(e) => onChange('service', e.target.value)} />
        </FormField>
        <FormField id="message" label="Detalles de tu proyecto" error={errors.message}>
          <Textarea id="message" rows={4} maxLength={1000} placeholder="Medidas, materiales o la idea que tienes" value={values.message} aria-invalid={invalid('message')} onChange={(e) => onChange('message', e.target.value)} />
        </FormField>
        {/* Campo trampa contra spam: oculto para las personas */}
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" value={values.website} onChange={(e) => onChange('website', e.target.value)} />
        <Button type="submit" variant="brand" size="hero" disabled={isSending}>{isSending ? 'Enviando...' : 'Enviar solicitud'}</Button>
        <div role="status" className="grid gap-3">
          {isSent && <Alert><AlertDescription className="text-base text-whatsapp">¡Recibimos tu solicitud! Te contactaremos por teléfono o WhatsApp.</AlertDescription></Alert>}
          {errorMessage && <Alert variant="destructive"><AlertDescription>{errorMessage}</AlertDescription></Alert>}
          {fallback && <WhatsappButton {...fallback} label="Enviar por WhatsApp" />}
        </div>
        <p className="text-sm text-muted-foreground">Usamos tus datos solo para responder tu cotización. <Link href={privacyHref} className="underline">Aviso de privacidad</Link></p>
      </form>
    </section>
  )
}
