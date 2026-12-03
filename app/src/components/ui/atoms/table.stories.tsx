import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Table } from './table'
import source from './table.tsx?raw'

/** Atoms/Table */
const meta = {
  title: 'Atoms/Table',
  component: Table,
  parameters: { componentSource: source },
  args: { 'aria-label': 'Tabla' },
} satisfies Meta<typeof Table>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
