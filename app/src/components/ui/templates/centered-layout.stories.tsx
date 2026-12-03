import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, within } from 'storybook/test'
import { CenteredLayout } from './centered-layout'
import source from './centered-layout.tsx?raw'

/** Columna centrada para el contenido del panel. */
const meta = {
  title: 'Templates/CenteredLayout',
  component: CenteredLayout,
  parameters: { componentSource: source, layout: 'fullscreen' },
  argTypes: { width: { control: 'radio', options: ['form', 'wide'] } },
  args: { title: 'Sucursal', description: 'Datos que se muestran en la web.', children: <p>Contenido</p> },
} satisfies Meta<typeof CenteredLayout>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('heading', { name: 'Sucursal' })).toBeVisible()
  },
}

/** Ancho de formulario. */
export const Form: Story = { args: { width: 'form' } }

/** En un teléfono. */
export const Mobile: Story = { globals: { viewport: { value: 'mobile1' } } }
