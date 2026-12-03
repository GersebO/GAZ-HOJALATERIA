import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'
import { HeroBanner } from './hero-banner'
import source from './hero-banner.tsx?raw'

/** Organisms/HeroBanner */
const meta = {
  title: 'Organisms/HeroBanner',
  component: HeroBanner,
  parameters: { componentSource: source, layout: 'fullscreen' },
  args: { whatsapp: { href: 'https://wa.me/56982782490' }, servicesHref: '#servicios' },
} satisfies Meta<typeof HeroBanner>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('link', { name: 'Cotiza por WhatsApp' })).toBeVisible()
  },
}
