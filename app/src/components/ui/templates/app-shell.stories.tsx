import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { brand } from '@/config/brand'
import { AppShell } from './app-shell'
import source from './app-shell.tsx?raw'

/** Templates/AppShell */
const meta = {
  title: 'Templates/AppShell',
  component: AppShell,
  parameters: { componentSource: source, layout: 'fullscreen' },
  args: { brand: { ...brand, href: '/leads' }, sidebar: <span>Menú</span>, header: <span>Cabecera</span>, children: <p>Contenido</p> },
} satisfies Meta<typeof AppShell>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
