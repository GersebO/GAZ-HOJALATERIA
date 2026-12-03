import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { brand } from '@/config/brand'
import { LandingLayout } from './landing-layout'
import source from './landing-layout.tsx?raw'

/** Templates/LandingLayout */
const meta = {
  title: 'Templates/LandingLayout',
  component: LandingLayout,
  parameters: { componentSource: source, layout: 'fullscreen' },
  args: { brand, homeHref: '/', header: <span>Navegación</span>, children: <p className="p-8">Contenido</p> },
} satisfies Meta<typeof LandingLayout>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
