import type { Metadata, Viewport } from 'next'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata: Metadata = {
  title: 'کافه رزرواسیون',
  description: 'سیستم رزرواسیون آنلاین کافه',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'کافه',
  },
}

export const viewport: Viewport = {
  themeColor: '#1a1a1a',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body className="bg-[#1a1a1a] text-white font-sans antialiased">
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: '#2a2a2a',
              color: '#fff',
              borderRadius: '12px',
              direction: 'rtl',
            },
          }}
        />
        {children}
      </body>
    </html>
  )
}