'use client'

import { useState } from 'react'

const LION_CHEERS = [
  'Tùng cheng! Chúc bạn năm mới điểm 10 rực rỡ!',
  'Lân chúc bạn học đâu hiểu đó, tiến bộ mỗi ngày!',
  'Khai bút đầu xuân — Vững căn bản, bứt phá ngay!',
  'Chúc gia đình An Khang – Học sinh Chăm Ngoan!',
  'Tài Lộc đầy nhà — Toán, KHTN, Anh văn siêu giỏi!',
]

/**
 * Bé Lân Chibi Múa Xuân tối ưu hiệu năng cao:
 * - Ảnh WebP tách nền siêu nhẹ (~25 KB), cache bất biến trên Vercel Edge CDN (0 gọi Database).
 * - Khai báo sẵn width/height + decoding="async" + fetchPriority="low" để không bao giờ ảnh hưởng LCP/CLS.
 * - Chuyển động múa lân nhún nhảy sống động 60 FPS thuần CSS GPU (transform/opacity).
 */
export function TetCuteLion({
  animated = true,
  interactive = true,
  className = 'w-28 h-28',
  onCheer,
}: {
  animated?: boolean
  interactive?: boolean
  className?: string
  onCheer?: () => void
}) {
  const [cheerText, setCheerText] = useState('')
  const [cheerIdx, setCheerIdx] = useState(0)
  const [hopping, setHopping] = useState(false)

  const handleClick = () => {
    if (!interactive) return
    const nextMsg = LION_CHEERS[cheerIdx % LION_CHEERS.length]
    setCheerIdx((i) => i + 1)
    setCheerText(nextMsg)
    setHopping(true)
    onCheer?.()
    window.setTimeout(() => setHopping(false), 620)
    window.setTimeout(() => {
      setCheerText((curr) => (curr === nextMsg ? '' : curr))
    }, 3200)
  }

  const mascotVisual = (
    <div className="relative w-full h-full flex flex-col items-center justify-end select-none">
      {/* 2 tia sao vàng lấp lánh nhẹ quanh bé Lân */}
      {animated && (
        <>
          <svg
            viewBox="0 0 20 20"
            fill="none"
            className="pointer-events-none absolute top-0 left-1 w-3.5 h-3.5 tet-bulb-blink-1"
            aria-hidden="true"
          >
            <path
              d="M10 0 L12.3 7.7 L20 10 L12.3 12.3 L10 20 L7.7 12.3 L0 10 L7.7 7.7 Z"
              fill="#FACC15"
            />
          </svg>
          <svg
            viewBox="0 0 20 20"
            fill="none"
            className="pointer-events-none absolute top-1 right-1 w-3 h-3 tet-bulb-blink-2"
            aria-hidden="true"
          >
            <path
              d="M10 0 L12.3 7.7 L20 10 L12.3 12.3 L10 20 L7.7 12.3 L0 10 L7.7 7.7 Z"
              fill="#FEF08A"
            />
          </svg>
        </>
      )}

      {/* Ảnh bé Lân WebP siêu nhẹ nhún nhảy theo nhịp múa lân */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/tet-lion-mascot.webp"
        alt="Bé Lân múa chúc Tết Tài Lộc"
        width={256}
        height={251}
        decoding="async"
        loading="eager"
        fetchPriority="low"
        draggable={false}
        className={`w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(185,28,28,0.22)] ${
          animated ? 'tet-mascot-dance' : ''
        }`}
      />

      {/* Bóng nền co giãn đồng bộ theo nhịp nhảy của bé Lân */}
      <span
        className={`pointer-events-none -mt-1.5 h-2 w-[62%] rounded-full bg-red-950/20 blur-[1.5px] ${
          animated ? 'tet-lion-shadow' : ''
        }`}
        aria-hidden="true"
      />
    </div>
  )

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {/* Bong bóng lời chúc dễ thương khi bấm vào bé Lân */}
      {cheerText && (
        <div className="absolute top-full mt-1.5 left-1/2 -translate-x-1/2 z-30 w-max max-w-[230px] rounded-2xl bg-gradient-to-r from-red-600 to-amber-600 text-amber-50 border-2 border-amber-300 px-3 py-1.5 text-[11px] font-extrabold shadow-lg text-center pointer-events-none animate-float-gentle">
          {cheerText}
        </div>
      )}

      {interactive ? (
        <button
          type="button"
          onClick={handleClick}
          title="Bấm vào bé Lân để nhận lời chúc Tết & bắn pháo hoa!"
          className={`w-full h-full cursor-pointer focus:outline-none transition-transform duration-200 hover:scale-105 ${
            hopping ? '-translate-y-3 scale-110' : ''
          }`}
          aria-label="Bé Lân múa chúc Tết Tài Lộc"
        >
          {mascotVisual}
        </button>
      ) : (
        mascotVisual
      )}
    </div>
  )
}
