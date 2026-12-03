import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Spinner } from './spinner'
import source from './spinner.tsx?raw'

/** Atoms/Spinner */
const meta = {
  title: 'Atoms/Spinner',
  component: Spinner,
  parameters: { componentSource: source },
  args: {},
} satisfies Meta<typeof Spinner>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
