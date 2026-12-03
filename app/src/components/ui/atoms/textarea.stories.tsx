import type { Meta, StoryObj } from '@storybook/nextjs-vite'

import { Textarea } from './textarea'
import source from './textarea.tsx?raw'

/** Atoms/Textarea */
const meta = {
  title: 'Atoms/Textarea',
  component: Textarea,
  parameters: { componentSource: source },
  args: { 'aria-label': 'Descripción' },
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
