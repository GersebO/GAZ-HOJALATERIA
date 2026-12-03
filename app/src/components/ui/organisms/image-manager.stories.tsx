import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { fn } from 'storybook/test'
import { ImageManager } from './image-manager'
import source from './image-manager.tsx?raw'

/** Organisms/ImageManager */
const meta = {
  title: 'Organisms/ImageManager',
  component: ImageManager,
  parameters: { componentSource: source },
  args: { images: [], alt: '', onAltChange: fn(), onUpload: fn(), onRemove: fn() },
} satisfies Meta<typeof ImageManager>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
