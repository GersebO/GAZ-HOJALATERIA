import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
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
