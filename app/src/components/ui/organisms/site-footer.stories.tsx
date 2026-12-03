import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'
import { SiteFooter } from './site-footer'
import source from './site-footer.tsx?raw'

/** Organisms/SiteFooter */
const meta = {
  title: 'Organisms/SiteFooter',
  component: SiteFooter,
  parameters: { componentSource: source },
  args: { name: 'GAZ Hojalatería', address: 'Avenida Central 316', phone: '+56 9 8278 2490', socials: [], privacyHref: '/privacidad' },
} satisfies Meta<typeof SiteFooter>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('link', { name: 'Aviso de privacidad' })).toBeVisible()
  },
}
