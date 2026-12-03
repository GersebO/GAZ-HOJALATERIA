import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'
import { WhatsappButton } from './whatsapp-button'
import source from './whatsapp-button.tsx?raw'

/** Molecules/WhatsappButton */
const meta = {
  title: 'Molecules/WhatsappButton',
  component: WhatsappButton,
  parameters: { componentSource: source },
  args: { href: 'https://wa.me/56982782490', label: 'Cotizar' },
} satisfies Meta<typeof WhatsappButton>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('link', { name: 'Cotizar' })).toHaveAttribute('target', '_blank')
  },
}
