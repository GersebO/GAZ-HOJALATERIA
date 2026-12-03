import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { ProjectDetail } from './project-detail'
import source from './project-detail.tsx?raw'

/** Organisms/ProjectDetail */
const meta = {
  title: 'Organisms/ProjectDetail',
  component: ProjectDetail,
  parameters: { componentSource: source },
  args: { project: { slug: 'a', title: 'Canaleta', description: 'A medida.', material: 'Zincalum', images: [], whatsapp: { href: 'https://wa.me/56982782490' } }, onClose: fn() },
} satisfies Meta<typeof ProjectDetail>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ args }) => {
    await userEvent.keyboard('{Escape}')
    await expect(args.onClose).toHaveBeenCalled()
  },
}
