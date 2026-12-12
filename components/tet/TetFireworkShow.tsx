'use client'

import { TetFireworkBurst } from '@/components/tet/TetArtwork'

interface FireworkSpot {
  id: number
  top: string
  left: string
  sizeClass: string
  delay: string
  duration: string
  palette: 'gold' | 'crimson' | 'peach' | 'emerald'
  mobileHidden?: boolean
}

const SKY_FIREWORKS: FireworkSpot[] = [
  {
    id: 1,
    top: '8%',
    left: '11%',
    sizeClass: 'w-20 h-20 sm:w-28 sm:h-28',
    delay: '0s',
    duration: '4.2s',
    palette: 'gold',
  },
  {
    id: 2,
    top: '11%',
    left: '82%',
    sizeClass: 'w-20 h-20 sm:w-28 sm:h-28',
    delay: '1.5s',
    duration: '4.6s',
    palette: 'crimson',
  },
  {
    id: 3,
    top: '22%',
    left: '48%',
    sizeClass: 'w-16 h-16 sm:w-24 sm:h-24',
    delay: '2.8s',
    duration: '4.4s',
    palette: 'peach',
  },
  {
    id: 4,
    top: '30%',
    left: '16%',
    sizeClass: 'w-20 h-20 sm:w-24 sm:h-24',
    delay: '0.9s',
    duration: '5.0s',
    palette: 'emerald',
    mobileHidden: true,
  },
  {
    id: 5,
    top: '28%',
    left: '76%',
    sizeClass: 'w-20 h-20 sm:w-24 sm:h-24',
    delay: '3.4s',
    duration: '4.8s',
    palette: 'gold',
    mobileHidden: true,
  },
]

const SALVO_BURSTS: Array<{
  top: string
  left: string
  delay: string
  palette: 'gold' | 'crimson' | 'peach'
  sizeClass: string
}> = [
  { top: '16%', left: '26%', delay: '0s', palette: 'gold', sizeClass: 'w-28 h-28 sm:w-36 sm:h-36' },
  { top: '12%', left: '50%', delay: '0.18s', palette: 'crimson', sizeClass: 'w-32 h-32 sm:w-40 sm:h-40' },
  { top: '18%', left: '74%', delay: '0.36s', palette: 'peach', sizeClass: 'w-28 h-28 sm:w-36 sm:h-36' },
]

/**
 * Màn pháo hoa nở bung đa tầng rực rỡ bằng thuần CSS GPU + SVG (0 Canvas loop, 60 FPS)
 * Hỗ trợ nút bấm bắn thêm tràng pháo hoa chào xuân (`salvoKey`).
 */
export function TetFireworkShow({
  enabled = true,
  salvoKey = 0,
  compact = false,
}: {
  enabled?: boolean
  salvoKey?: number
  compact?: boolean
}) {
  if (!enabled) return null

  const items = compact ? SKY_FIREWORKS.slice(0, 3) : SKY_FIREWORKS

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden z-10"
      aria-hidden="true"
    >
      {/* Pháo hoa tự động nở bung luân phiên trên nền trời xuân */}
      {items.map((fw) => (
        <div
          key={fw.id}
          className={`absolute -translate-x-1/2 -translate-y-1/2 tet-firework-bloom ${
            fw.mobileHidden ? 'hidden sm:block' : 'block'
          }`}
          style={{
            top: fw.top,
            left: fw.left,
            animationDelay: fw.delay,
            animationDuration: fw.duration,
          }}
        >
          <TetFireworkBurst className={fw.sizeClass} palette={fw.palette} />
        </div>
      ))}

      {/* Tràng pháo hoa ăn mừng bùng nổ tức thì khi bấm vào dây pháo / nút bắn pháo hoa */}
      {salvoKey > 0 &&
        SALVO_BURSTS.map((b, idx) => (
          <div
            key={`${salvoKey}-${idx}`}
            className="absolute -translate-x-1/2 -translate-y-1/2 tet-salvo-boom"
            style={{
              top: b.top,
              left: b.left,
              animationDelay: b.delay,
            }}
          >
            <TetFireworkBurst className={b.sizeClass} palette={b.palette} />
          </div>
        ))}
    </div>
  )
}
