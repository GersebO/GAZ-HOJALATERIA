import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'
import { Inbox } from 'lucide-react'
import { AppSidebar } from './app-sidebar'
import source from './app-sidebar.tsx?raw'

/** Organisms/AppSidebar */
const meta = {
  title: 'Organisms/AppSidebar',
  component: AppSidebar,
  parameters: { componentSource: source },
  args: { activeId: 'leads', items: [{ id: 'leads', href: '/leads', label: 'Solicitudes', icon: Inbox }] },
} satisfies Meta<typeof AppSidebar>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('link', { name: 'Solicitudes' })).toHaveAttribute('aria-current', 'page')
  },
}
