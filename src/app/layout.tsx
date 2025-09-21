import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'WebForCode - 高端代码生成与协作平台',
  description: '面向技术开发者和高级用户的代码生成与协作平台，支持实时AI辅助编程、多人协作、代码调试和自动化部署。',
  keywords: '代码生成,协作开发,AI编程,实时协作,代码调试,自动化部署',
  authors: [{ name: 'WebForCode Team' }],
  creator: 'WebForCode',
  publisher: 'WebForCode',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    url: 'https://webforcode.com',
    siteName: 'WebForCode',
    title: 'WebForCode - 高端代码生成与协作平台',
    description: '面向技术开发者和高级用户的代码生成与协作平台',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'WebForCode Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WebForCode - 高端代码生成与协作平台',
    description: '面向技术开发者和高级用户的代码生成与协作平台',
    images: ['/twitter-image.jpg'],
  },
  viewport: 'width=device-width, initial-scale=1',
  themeColor: '#3b82f6',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="h-full">
      <body className={`${inter.className} h-full bg-gray-50 antialiased`}>
        <Providers>
          <div className="min-h-full">
            {children}
          </div>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}

