import type { Meta, StoryObj } from '@storybook/nextjs-vite'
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
export const Playground: Story = {}
