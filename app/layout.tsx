import '@fontsource/rozha-one/latin-400.css'
import '@fontsource/mukta/latin-400.css'
import '@fontsource/mukta/latin-600.css'
import '@fontsource/mukta/latin-ext-400.css'
import './globals.css'
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Kundli, explained',
  description: 'See your Vedic birth chart, with the reason behind every line of the reading.',
}
export const viewport: Viewport = { themeColor: '#f4b720' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
