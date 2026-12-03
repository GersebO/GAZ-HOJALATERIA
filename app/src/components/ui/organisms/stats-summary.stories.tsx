import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'
import { StatsSummary } from './stats-summary'
import source from './stats-summary.tsx?raw'

/** Organisms/StatsSummary */
const meta = {
  title: 'Organisms/StatsSummary',
  component: StatsSummary,
  parameters: { componentSource: source },
  args: { items: [{ label: 'Clics a WhatsApp', value: 3 }] },
} satisfies Meta<typeof StatsSummary>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText('Clics a WhatsApp')).toBeVisible()
  },
}
