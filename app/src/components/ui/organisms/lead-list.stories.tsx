import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { lead } from '../fixtures/gaz'
import { LeadList } from './lead-list'
import source from './lead-list.tsx?raw'

/** Organisms/LeadList */
const meta = {
  title: 'Organisms/LeadList',
  component: LeadList,
  parameters: { componentSource: source, layout: 'fullscreen' },
  args: { leads: [lead], statusOptions: [{ value: 'nuevo', label: 'Nuevo' }], onSave: fn(), onRemove: fn() },
} satisfies Meta<typeof LeadList>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await userEvent.type(canvas.getByRole('textbox', { name: 'Nota sobre Juan Pérez' }), 'llamar')
    await userEvent.click(canvas.getByRole('button', { name: 'Guardar' }))
    await expect(canvas.getByText('Correo pendiente')).toBeVisible()
  },
}

/** Sin solicitudes. */
export const Empty: Story = { args: { leads: [] } }
