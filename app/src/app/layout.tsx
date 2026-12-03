import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { config } from '@/utils/config'
import './globals.css'

const inter = Inter({ variable: '--font-sans', subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: 'GAZ Hojalatería | Fabricación y Trabajos a Medida en Santiago',
  description: 'Fabricación y trabajos de hojalatería a medida en Santiago. Cotiza por WhatsApp o formulario.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL" className={`${inter.variable} dark`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  )
}
