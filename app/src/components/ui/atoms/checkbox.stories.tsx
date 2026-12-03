import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Checkbox } from './checkbox'
import source from './checkbox.tsx?raw'

/** Atoms/Checkbox */
const meta = {
  title: 'Atoms/Checkbox',
  component: Checkbox,
  parameters: { componentSource: source },
  args: { 'aria-label': 'Activo' },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
