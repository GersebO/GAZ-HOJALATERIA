import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { leadValues, whatsapp } from '../fixtures/gaz'
import { LeadForm } from './lead-form'
import source from './lead-form.tsx?raw'

/** Organisms/LeadForm */
const meta = {
  title: 'Organisms/LeadForm',
  component: LeadForm,
  parameters: { componentSource: source, layout: 'fullscreen' },
  args: { values: { name: '', phone: '', service: 'general', message: '', website: '' }, serviceOptions: [{ value: 'general', label: 'General' }], errors: { phone: 'Teléfono inválido' }, privacyHref: '/privacidad', onChange: fn(), onSubmit: fn() },
} satisfies Meta<typeof LeadForm>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Enviar solicitud' }))
    await expect(args.onSubmit).toHaveBeenCalled()
    await expect(canvas.getByText('Teléfono inválido')).toBeVisible()
  },
}

/** Enviando: el botón queda deshabilitado. */
export const Sending: Story = {
  args: { errors: {}, isSending: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('button', { name: 'Enviando...' })).toBeDisabled()
    await expect(args).toBeDefined()
  },
}

/** La API confirmó la solicitud. */
export const Sent: Story = {
  args: { errors: {}, isSent: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText(/Recibimos tu solicitud/)).toBeVisible()
    await expect(args).toBeDefined()
  },
}

/** Falló el envío: datos conservados y salida por WhatsApp. */
export const Failed: Story = {
  args: { errors: {}, values: leadValues, errorMessage: 'No se pudo conectar con el servidor', fallback: whatsapp },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('link', { name: 'Enviar por WhatsApp' })).toBeVisible()
    await expect(args).toBeDefined()
  },
}
