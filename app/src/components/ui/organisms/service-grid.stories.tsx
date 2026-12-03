import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'
import { Wrench } from 'lucide-react'
import { ServiceGrid } from './service-grid'
import source from './service-grid.tsx?raw'

/** Organisms/ServiceGrid */
const meta = {
  title: 'Organisms/ServiceGrid',
  component: ServiceGrid,
  parameters: { componentSource: source, layout: 'fullscreen' },
  args: { services: [{ id: 'a', icon: Wrench, name: 'Ductos y Canaletas', description: 'A medida.', whatsapp: { href: 'https://wa.me/56982782490' } }] },
} satisfies Meta<typeof ServiceGrid>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('link', { name: 'Cotizar Ductos y Canaletas por WhatsApp' })).toBeVisible()
  },
}
