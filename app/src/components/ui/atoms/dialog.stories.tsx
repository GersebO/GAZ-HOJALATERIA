import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Dialog } from './dialog'
import source from './dialog.tsx?raw'

/** Atoms/Dialog */
const meta = {
  title: 'Atoms/Dialog',
  component: Dialog,
  parameters: { componentSource: source },
  args: { open: false },
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
