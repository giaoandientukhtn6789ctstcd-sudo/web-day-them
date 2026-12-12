import type { Metadata } from 'next'
import './globals.css'
import { ThemeProvider } from '@/components/theme/ThemeProvider'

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

const THEME_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem('tt_ui_theme_v1');if(raw){var p=JSON.parse(raw);if(p&&(p.theme==='default'||p.theme==='tet')){document.documentElement.dataset.theme=p.theme;return;}}document.documentElement.dataset.theme='tet';}catch(e){document.documentElement.dataset.theme='tet';}})();`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-theme="tet" suppressHydrationWarning className="h-full antialiased">
      <head>
        <link
          rel="preload"
          href="/fonts/nunito-vietnamese.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/nunito-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-study-dots text-slate-800 selection:bg-amber-200 selection:text-red-900">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
