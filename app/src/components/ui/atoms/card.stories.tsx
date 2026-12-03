import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Card } from './card'
import source from './card.tsx?raw'

/** Atoms/Card */
const meta = {
  title: 'Atoms/Card',
  component: Card,
  parameters: { componentSource: source },
  args: { children: 'Contenido' },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
