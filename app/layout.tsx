import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Teemdrop ↔ PagePilot Integration',
  description: 'Automated order processing between PagePilot and Teemdrop',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
