import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'
import { ProjectImage } from './project-image'
import source from './project-image.tsx?raw'

/** Atoms/ProjectImage */
const meta = {
  title: 'Atoms/ProjectImage',
  component: ProjectImage,
  parameters: { componentSource: source },
  args: { alt: 'Canaleta', className: 'w-72' },
} satisfies Meta<typeof ProjectImage>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('img', { name: 'Canaleta (foto pendiente)' })).toBeVisible()
  },
}
