import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Label } from './label'
import source from './label.tsx?raw'

/** Atoms/Label */
const meta = {
  title: 'Atoms/Label',
  component: Label,
  parameters: { componentSource: source },
  args: { children: 'Nombre' },
} satisfies Meta<typeof Label>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
