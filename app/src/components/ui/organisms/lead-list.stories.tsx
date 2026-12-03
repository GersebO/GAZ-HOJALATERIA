import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { fn } from 'storybook/test'
import { LeadList } from './lead-list'
import source from './lead-list.tsx?raw'

/** Organisms/LeadList */
const meta = {
  title: 'Organisms/LeadList',
  component: LeadList,
  parameters: { componentSource: source, layout: 'fullscreen' },
  args: { leads: [{ id: '1', name: 'Juan', phone: '+56912345678', whatsappHref: 'https://wa.me/56912345678', service: 'General', message: '', status: 'nuevo', note: '', date: '02-12-26', isNotified: false }], statusOptions: [{ value: 'nuevo', label: 'Nuevo' }], onSave: fn(), onRemove: fn() },
} satisfies Meta<typeof LeadList>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}
