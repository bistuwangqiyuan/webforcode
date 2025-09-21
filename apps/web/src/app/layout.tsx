import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CodeCollab - AI-Powered Code Generation & Collaboration Platform',
  description: 'A high-end code generation and collaboration platform for developers with real-time AI assistance and team collaboration features.',
  keywords: ['code generation', 'collaboration', 'AI programming', 'developer tools', 'real-time coding'],
  authors: [{ name: 'CodeCollab Team' }],
  viewport: 'width=device-width, initial-scale=1',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    title: 'CodeCollab - AI-Powered Code Generation & Collaboration Platform',
    description: 'A high-end code generation and collaboration platform for developers',
    siteName: 'CodeCollab',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CodeCollab - AI-Powered Code Generation & Collaboration Platform',
    description: 'A high-end code generation and collaboration platform for developers',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'hsl(var(--card))',
                color: 'hsl(var(--card-foreground))',
                border: '1px solid hsl(var(--border))',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  )
}

