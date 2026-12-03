import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Alert } from './alert'
import source from './alert.tsx?raw'

/** Atoms/Alert */
const meta = {
  title: 'Atoms/Alert',
  component: Alert,
  parameters: { componentSource: source },
  args: { children: 'Aviso' },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
