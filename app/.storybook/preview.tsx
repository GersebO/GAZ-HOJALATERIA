// .storybook/preview.tsx
import type { Preview } from '@storybook/nextjs-vite'
import '../src/app/globals.css'
import { DocsPage } from './docs-page'

const preview: Preview = {
  // Una entrada por componente que abre su Docs: las historias ('!dev') se ven dentro de la Docs
  // y siguen corriendo como tests. Las pages usan ['dev', '!autodocs'].
  tags: ['autodocs', '!dev'],
  parameters: {
    nextjs: { appDirectory: true },
    layout: 'centered',
    docs: { page: DocsPage, source: { type: 'dynamic' } },
    // El snippet omite los callbacks fn(), que solo sirven para el panel Actions
    jsx: { filterProps: (value: unknown) => typeof value !== 'function' },
    // Las infracciones de accesibilidad se muestran en el panel, sin hacer fallar los tests
    a11y: { test: 'todo' },
    options: {
      storySort: { order: ['Fundamentos', 'Atoms', 'Molecules', 'Organisms', 'Templates', 'Pages'] },
    },
  },
}

export default preview
