import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Button } from './button'
import source from './button.tsx?raw'

/** Atoms/Button */
const meta = {
  title: 'Atoms/Button',
  component: Button,
  parameters: { componentSource: source },
  args: { children: 'Cotizar', variant: 'brand' },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
