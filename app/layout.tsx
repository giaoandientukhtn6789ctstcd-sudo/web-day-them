import type { Metadata } from 'next'
import { Nunito } from 'next/font/google'
import './globals.css'

const nunito = Nunito({
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '700', '800', '900'],
  display: 'swap',
  variable: '--font-nunito',
})

export const metadata: Metadata = {
  title: {
    default: 'Lớp Học Thêm Thăng Tiến — Hệ Thống Quản Lý Học Tập',
    template: '%s | Lớp Học Thêm Thăng Tiến',
  },
  description:
    'Hệ thống học tập, giao bài, chấm bài, điểm danh và theo dõi tiến bộ của Lớp Học Thêm Thăng Tiến (Toán – KHTN – Anh văn từ lớp 6 đến lớp 9 & Anh văn thiếu nhi).',
  applicationName: 'Thăng Tiến Edu',
  keywords: ['Lớp Học Thêm Thăng Tiến', 'Toán KHTN Anh', 'Học tập trực tuyến', 'Thăng Tiến Edu'],
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="vi" className={`${nunito.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-study-dots text-slate-800 selection:bg-indigo-200 selection:text-indigo-900">
        {children}
      </body>
    </html>
  )
}
