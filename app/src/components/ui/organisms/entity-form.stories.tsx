import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { EntityForm } from './entity-form'
import source from './entity-form.tsx?raw'

/** Organisms/EntityForm */
const meta = {
  title: 'Organisms/EntityForm',
  component: EntityForm,
  parameters: { componentSource: source },
  args: { fields: [{ name: 'name', label: 'Nombre' }], values: { name: '' }, errors: {}, onChange: fn(), onSubmit: fn() },
} satisfies Meta<typeof EntityForm>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Guardar' }))
    await expect(args.onSubmit).toHaveBeenCalled()
  },
}
