import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, within } from 'storybook/test'
import { ProjectTable } from './project-table'
import source from './project-table.tsx?raw'

/** Organisms/ProjectTable */
const meta = {
  title: 'Organisms/ProjectTable',
  component: ProjectTable,
  parameters: { componentSource: source, layout: 'fullscreen' },
  args: { rows: [{ id: '1', title: 'Canaleta', service: 'Ductos', sortOrder: 1, isActive: true, imageCount: 0 }], onEdit: fn(), onRemove: fn() },
} satisfies Meta<typeof ProjectTable>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('button', { name: 'Editar Canaleta' })).toBeVisible()
  },
}

/** Sin trabajos. */
export const Empty: Story = { args: { rows: [] } }
