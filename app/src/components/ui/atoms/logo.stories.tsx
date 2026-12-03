import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { brand } from '@/config/brand'
import { Logo } from './logo'
import source from './logo.tsx?raw'

/** Atoms/Logo */
const meta = {
  title: 'Atoms/Logo',
  component: Logo,
  parameters: { componentSource: source },
  args: { brand },
} satisfies Meta<typeof Logo>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
