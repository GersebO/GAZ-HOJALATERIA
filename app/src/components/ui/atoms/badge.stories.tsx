import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Badge } from './badge'
import source from './badge.tsx?raw'

/** Atoms/Badge */
const meta = {
  title: 'Atoms/Badge',
  component: Badge,
  parameters: { componentSource: source },
  args: { children: 'Visible' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
