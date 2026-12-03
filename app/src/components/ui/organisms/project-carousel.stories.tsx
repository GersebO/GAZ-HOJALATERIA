import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent, within } from 'storybook/test'
import { ProjectCarousel } from './project-carousel'
import source from './project-carousel.tsx?raw'

/** Organisms/ProjectCarousel */
const meta = {
  title: 'Organisms/ProjectCarousel',
  component: ProjectCarousel,
  parameters: { componentSource: source, layout: 'fullscreen' },
  args: { filters: [{ id: '', label: 'Todos' }], projects: [{ slug: 'a', service: 'x', title: 'Canaleta' }, { slug: 'b', service: 'x', title: 'Campana' }], onOpen: fn() },
} satisfies Meta<typeof ProjectCarousel>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Siguiente' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Ver detalle de Campana' }))
    await expect(args.onOpen).toHaveBeenCalledWith('b')
  },
}
