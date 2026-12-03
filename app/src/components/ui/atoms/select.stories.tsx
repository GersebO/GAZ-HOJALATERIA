import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Select } from './select'
import source from './select.tsx?raw'

/** Atoms/Select */
const meta = {
  title: 'Atoms/Select',
  component: Select,
  parameters: { componentSource: source },
  args: { 'aria-label': 'Estado', options: [{ value: 'nuevo', label: 'Nuevo' }, { value: 'ganado', label: 'Ganado' }] },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
