import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ValueMyTime - 时间价值计算器',
  description: '量化你的时间价值，让每一秒都有意义',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className={`${inter.className} antialiased`}>
        <div className="min-h-screen cream-gradient">
          {children}
        </div>
      </body>
    </html>
  )
}