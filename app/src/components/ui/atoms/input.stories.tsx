import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Input } from './input'
import source from './input.tsx?raw'

/** Atoms/Input */
const meta = {
  title: 'Atoms/Input',
  component: Input,
  parameters: { componentSource: source },
  args: { 'aria-label': 'Nombre' },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
