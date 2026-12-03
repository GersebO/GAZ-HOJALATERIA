import type { Meta, StoryObj } from '@storybook/nextjs-vite'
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
export const Playground: Story = {}
