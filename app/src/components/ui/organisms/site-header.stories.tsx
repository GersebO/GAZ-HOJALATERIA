import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'
import { SiteHeader } from './site-header'
import source from './site-header.tsx?raw'

/** Organisms/SiteHeader */
const meta = {
  title: 'Organisms/SiteHeader',
  component: SiteHeader,
  parameters: { componentSource: source },
  args: { quoteHref: '#contacto' },
} satisfies Meta<typeof SiteHeader>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('link', { name: 'Cotizar ahora' })).toHaveAttribute('href', '#contacto')
  },
}
