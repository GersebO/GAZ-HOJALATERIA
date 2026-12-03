import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'
import { LegalArticle } from './legal-article'
import source from './legal-article.tsx?raw'

/** Organisms/LegalArticle */
const meta = {
  title: 'Organisms/LegalArticle',
  component: LegalArticle,
  parameters: { componentSource: source },
  args: { title: 'Aviso de privacidad', backHref: '/', sections: [{ heading: 'Datos', body: 'Texto.' }] },
} satisfies Meta<typeof LegalArticle>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole('heading', { name: 'Aviso de privacidad' })).toBeVisible()
  },
}
