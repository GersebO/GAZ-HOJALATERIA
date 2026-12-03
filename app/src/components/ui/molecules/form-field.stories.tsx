import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Input } from '../atoms/input'
import { FormField } from './form-field'
import source from './form-field.tsx?raw'

/** Molecules/FormField */
const meta = {
  title: 'Molecules/FormField',
  component: FormField,
  parameters: { componentSource: source },
  args: { id: 'name', label: 'Nombre', children: <Input id="name" /> },
} satisfies Meta<typeof FormField>

export default meta
type Story = StoryObj<typeof meta>

/** Comportamiento principal. */
export const Playground: Story = {}

/** Con error. */
export const WithError: Story = { args: { error: "El nombre es obligatorio" } }
