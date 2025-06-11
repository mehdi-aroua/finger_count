import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Finger Counting',
  description: 'Advanced AI-powered hand gesture detection application that counts fingers in real-time using computer vision and machine learning technologies',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
