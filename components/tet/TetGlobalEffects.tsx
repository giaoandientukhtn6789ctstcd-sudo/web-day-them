'use client'

import { useEffect, useState } from 'react'
import { Sparkles, EyeOff } from 'lucide-react'
import { useTheme } from '@/components/theme/ThemeProvider'

interface PetalConfig {
  id: number
  left: string
  delay: string
  duration: string
  size: number
  kind: 'mai' | 'dao' | 'sparkle'
  mobileHidden?: boolean
}

/**
 * Danh sách cố định (deterministic) — KHÔNG dùng Math.random() khi render để tránh lỗi hydration/prerender Next.js 16.
 * Trên điện thoại chỉ hiển thị 8 cánh hoa để đảm bảo 60 FPS siêu mượt.
 */
const PETALS: PetalConfig[] = [
  { id: 1, left: '5%', delay: '0s', duration: '11s', size: 15, kind: 'mai' },
  { id: 2, left: '14%', delay: '3.2s', duration: '13s', size: 13, kind: 'dao' },
  { id: 3, left: '24%', delay: '1.4s', duration: '10.5s', size: 10, kind: 'sparkle' },
  { id: 4, left: '35%', delay: '5.1s', duration: '12.5s', size: 16, kind: 'mai' },
  { id: 5, left: '47%', delay: '2.2s', duration: '14s', size: 14, kind: 'dao' },
  { id: 6, left: '61%', delay: '0.8s', duration: '11.5s', size: 15, kind: 'mai' },
  { id: 7, left: '75%', delay: '4.4s', duration: '13.5s', size: 13, kind: 'dao' },
  { id: 8, left: '89%', delay: '1.9s', duration: '10.8s', size: 11, kind: 'sparkle' },
  { id: 9, left: '10%', delay: '6.8s', duration: '12.8s', size: 14, kind: 'dao', mobileHidden: true },
  { id: 10, left: '29%', delay: '7.5s', duration: '14.5s', size: 15, kind: 'mai', mobileHidden: true },
  { id: 11, left: '54%', delay: '6.1s', duration: '11.8s', size: 10, kind: 'sparkle', mobileHidden: true },
  { id: 12, left: '68%', delay: '8.3s', duration: '13.2s', size: 16, kind: 'mai', mobileHidden: true },
  { id: 13, left: '83%', delay: '5.7s', duration: '12.2s', size: 14, kind: 'dao', mobileHidden: true },
  { id: 14, left: '95%', delay: '3.9s', duration: '13.8s', size: 15, kind: 'mai', mobileHidden: true },
]

export function TetGlobalEffects() {
  const { isTet, effectsEnabled, toggleEffects } = useTheme()
  const [ready, setReady] = useState(false)

  // Kích hoạt hoa rơi sau frame vẽ đầu tiên để không bao giờ ảnh hưởng LCP / tốc độ tải trang
  useEffect(() => {
    const id = window.requestAnimationFrame(() => setReady(true))
    return () => window.cancelAnimationFrame(id)
  }, [])

  if (!isTet) return null

  return (
    <>
      {/* Lớp cánh hoa mai vàng, hoa đào hồng & ánh kim tuyến rơi thuần CSS GPU */}
      {ready && effectsEnabled && (
        <div
          className="tet-petals-layer pointer-events-none fixed inset-0 overflow-hidden z-30"
          aria-hidden="true"
        >
          {PETALS.map((petal) => (
            <span
              key={petal.id}
              className={`tet-petal ${petal.mobileHidden ? 'hidden sm:block' : 'block'}`}
              style={{
                left: petal.left,
                animationDelay: petal.delay,
                animationDuration: petal.duration,
              }}
            >
              {petal.kind === 'mai' && (
                <svg
                  width={petal.size}
                  height={petal.size}
                  viewBox="0 0 24 24"
                  fill="none"
                  className="tet-petal-spin"
                >
                  <g transform="translate(12 12)">
                    {[0, 72, 144, 216, 288].map((deg) => (
                      <ellipse
                        key={deg}
                        cx="0"
                        cy="-6"
                        rx="3.4"
                        ry="5.2"
                        fill="#FACC15"
                        transform={`rotate(${deg})`}
                      />
                    ))}
                    <circle cx="0" cy="0" r="2.3" fill="#EA580C" />
                  </g>
                </svg>
              )}

              {petal.kind === 'dao' && (
                <svg
                  width={petal.size}
                  height={petal.size}
                  viewBox="0 0 24 24"
                  fill="none"
                  className="tet-petal-spin"
                >
                  <g transform="translate(12 12)">
                    {[0, 72, 144, 216, 288].map((deg) => (
                      <ellipse
                        key={deg}
                        cx="0"
                        cy="-6"
                        rx="3.2"
                        ry="5.1"
                        fill="#FDA4AF"
                        transform={`rotate(${deg})`}
                      />
                    ))}
                    <circle cx="0" cy="0" r="2.2" fill="#E11D48" />
                  </g>
                </svg>
              )}

              {petal.kind === 'sparkle' && (
                <svg
                  width={petal.size}
                  height={petal.size}
                  viewBox="0 0 20 20"
                  fill="none"
                  className="tet-sparkle-pulse"
                >
                  <path
                    d="M10 0 L12.2 7.8 L20 10 L12.2 12.2 L10 20 L7.8 12.2 L0 10 L7.8 7.8 Z"
                    fill="#FDE047"
                  />
                </svg>
              )}
            </span>
          ))}
        </div>
      )}

      {/* Nút nhỏ kín đáo cho phép học sinh tự tắt/bật toàn bộ hiệu ứng Tết khi cần tập trung làm bài */}
      <button
        type="button"
        onClick={toggleEffects}
        title={
          effectsEnabled
            ? 'Tạm tắt hoa rơi, pháo hoa & đèn nhấp nháy để tập trung làm bài'
            : 'Bật lại hiệu ứng Tết lung linh'
        }
        className="fixed bottom-3 right-3 z-40 inline-flex items-center gap-1.5 rounded-full bg-white/90 hover:bg-amber-50 backdrop-blur-xs border-2 border-amber-300/90 text-red-800 px-3 py-1.5 text-[11px] font-extrabold shadow-md transition cursor-pointer"
      >
        {effectsEnabled ? (
          <>
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span className="hidden sm:inline">Hiệu ứng Tết: Bật</span>
          </>
        ) : (
          <>
            <EyeOff className="h-3.5 w-3.5 text-slate-400" />
            <span className="hidden sm:inline text-slate-500">Hiệu ứng Tết: Tắt</span>
          </>
        )}
      </button>
    </>
  )
}
