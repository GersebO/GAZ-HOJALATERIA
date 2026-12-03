import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, within } from 'storybook/test'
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
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByLabelText('Agregar foto')).toBeEnabled()
  },
}

/** Subiendo una foto. */
export const Loading: Story = { args: { isLoading: true } }
