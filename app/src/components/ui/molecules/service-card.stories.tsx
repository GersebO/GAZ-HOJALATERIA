import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Wrench } from 'lucide-react'
import { ServiceCard } from './service-card'
import source from './service-card.tsx?raw'

/** Molecules/ServiceCard */
const meta = {
  title: 'Molecules/ServiceCard',
  component: ServiceCard,
  parameters: { componentSource: source },
  args: { icon: Wrench, name: 'Ductos y Canaletas', description: 'A medida.', whatsapp: { href: 'https://wa.me/56982782490' } },
} satisfies Meta<typeof ServiceCard>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
