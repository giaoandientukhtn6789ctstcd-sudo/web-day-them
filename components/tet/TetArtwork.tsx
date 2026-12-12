import React, { useId } from 'react'

/**
 * Bộ đồ họa Vector SVG thuần siêu nhẹ (< 10KB) cho giao diện Tết Âm Lịch Việt Nam
 * Không tốn băng thông tải ảnh, sắc nét tuyệt đối trên mọi màn hình Retina.
 */

export function MaiBlossomIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <g transform="translate(32 32)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M0 -4 C-8 -10 -12 -24 0 -28 C12 -24 8 -10 0 -4 Z"
            fill="#FACC15"
            stroke="#F59E0B"
            strokeWidth="1.4"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="6.5" fill="#F97316" />
        <circle cx="0" cy="0" r="3" fill="#FEF08A" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <circle
            key={deg}
            cx="0"
            cy="-9.5"
            r="1.4"
            fill="#DC2626"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
    </svg>
  )
}

export function DaoBlossomIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <g transform="translate(32 32)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M0 -4 C-9 -11 -11 -25 0 -28 C11 -25 9 -11 0 -4 Z"
            fill="#FDA4AF"
            stroke="#F43F5E"
            strokeWidth="1.3"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="6" fill="#E11D48" />
        <circle cx="0" cy="0" r="2.8" fill="#FEF08A" />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <circle
            key={deg}
            cx="0"
            cy="-9"
            r="1.3"
            fill="#FDE047"
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
    </svg>
  )
}

export function TetLantern({
  className = 'w-14 h-24',
  label = 'Xuân',
}: {
  className?: string
  label?: string
}) {
  const uid = useId().replace(/:/g, '')
  const bodyId = `lanternBody-${uid}`
  const goldId = `lanternGold-${uid}`

  return (
    <svg viewBox="0 0 96 168" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={bodyId} cx="50%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="32%" stopColor="#EF4444" />
          <stop offset="85%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </radialGradient>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="50%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Dây treo */}
      <line x1="48" y1="0" x2="48" y2="26" stroke="#F59E0B" strokeWidth="3" />
      <circle cx="48" cy="24" r="4" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />

      {/* Nắp trên mạ vàng */}
      <rect x="30" y="26" width="36" height="8" rx="3" fill={`url(#${goldId})`} />

      {/* Thân đèn lồng đỏ son phát sáng */}
      <ellipse cx="48" cy="68" rx="35" ry="34" fill={`url(#${bodyId})`} />
      {/* Nan đèn lồng */}
      <ellipse cx="48" cy="68" rx="22" ry="33.5" stroke="#FCD34D" strokeOpacity="0.45" strokeWidth="1.4" />
      <ellipse cx="48" cy="68" rx="10" ry="34" stroke="#FCD34D" strokeOpacity="0.35" strokeWidth="1.2" />

      {/* Khung thoi vàng giữa đèn */}
      <rect
        x="35"
        y="55"
        width="26"
        height="26"
        rx="3"
        transform="rotate(45 48 68)"
        fill="#FEF3C7"
        stroke="#F59E0B"
        strokeWidth="2"
      />
      <text
        x="48"
        y="72"
        textAnchor="middle"
        fill="#B91C1C"
        fontSize="11"
        fontWeight="900"
        fontFamily="var(--font-nunito), sans-serif"
      >
        {label}
      </text>

      {/* Đế dưới mạ vàng */}
      <rect x="32" y="100" width="32" height="8" rx="3" fill={`url(#${goldId})`} />

      {/* Nút thắt & Tua rua vàng đỏ */}
      <circle cx="48" cy="115" r="4.5" fill="#F59E0B" />
      <path d="M48 119 L40 160" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M48 119 L44 164" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M48 119 L48 166" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M48 119 L52 164" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M48 119 L56 160" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

/** Cành Hoa Mai Vàng (góc trên bên trái) */
export function MaiBranchSvg({ className = 'w-36 h-28' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 150" fill="none" className={className} aria-hidden="true">
      {/* Cành gỗ nâu */}
      <path
        d="M-6 18 C36 24, 72 42, 118 44 C150 45, 178 32, 206 16"
        stroke="#78350F"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d="M52 34 C76 58, 92 84, 126 104"
        stroke="#92400E"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M112 43 C130 62, 154 70, 180 68"
        stroke="#92400E"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Lá non mùa xuân */}
      <ellipse cx="90" cy="34" rx="10" ry="4.5" transform="rotate(-24 90 34)" fill="#22C55E" />
      <ellipse cx="148" cy="54" rx="9" ry="4" transform="rotate(28 148 54)" fill="#4ADE80" />
      <ellipse cx="76" cy="70" rx="8" ry="3.8" transform="rotate(-40 76 70)" fill="#22C55E" />

      {/* Nụ hoa mai */}
      <circle cx="198" cy="20" r="5" fill="#FACC15" stroke="#D97706" strokeWidth="1.2" />
      <circle cx="176" cy="68" r="5.5" fill="#FDE047" stroke="#D97706" strokeWidth="1.2" />
      <circle cx="130" cy="106" r="4.8" fill="#FACC15" stroke="#D97706" strokeWidth="1.2" />

      {/* Hoa Mai lớn 1 */}
      <g transform="translate(56 42)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M0 -3 C-7 -9 -10 -21 0 -24 C10 -21 7 -9 0 -3 Z"
            fill="#FDE047"
            stroke="#F59E0B"
            strokeWidth="1.2"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="5" fill="#EA580C" />
        <circle cx="0" cy="0" r="2.2" fill="#FEF9C3" />
      </g>

      {/* Hoa Mai vừa 2 */}
      <g transform="translate(132 42) scale(0.82)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M0 -3 C-7 -9 -10 -21 0 -24 C10 -21 7 -9 0 -3 Z"
            fill="#FACC15"
            stroke="#D97706"
            strokeWidth="1.2"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="5" fill="#DC2626" />
        <circle cx="0" cy="0" r="2.2" fill="#FEF08A" />
      </g>

      {/* Hoa Mai nhỏ 3 */}
      <g transform="translate(96 86) scale(0.68)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M0 -3 C-7 -9 -10 -21 0 -24 C10 -21 7 -9 0 -3 Z"
            fill="#FEF08A"
            stroke="#F59E0B"
            strokeWidth="1.3"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="5" fill="#EA580C" />
      </g>
    </svg>
  )
}

/** Cành Hoa Đào Phai (góc trên bên phải) */
export function DaoBranchSvg({ className = 'w-36 h-28' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 150" fill="none" className={className} aria-hidden="true">
      <g transform="translate(220 0) scale(-1 1)">
        {/* Cành đào */}
        <path
          d="M-6 20 C40 28, 76 44, 122 46 C154 46, 182 34, 206 18"
          stroke="#6B2737"
          strokeWidth="5.2"
          strokeLinecap="round"
        />
        <path
          d="M56 36 C78 60, 96 88, 128 106"
          stroke="#7F2F42"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M116 45 C136 62, 160 68, 182 66"
          stroke="#7F2F42"
          strokeWidth="2.8"
          strokeLinecap="round"
        />

        {/* Lộc non */}
        <ellipse cx="94" cy="35" rx="9.5" ry="4" transform="rotate(-20 94 35)" fill="#34D399" />
        <ellipse cx="152" cy="54" rx="8.5" ry="3.8" transform="rotate(26 152 54)" fill="#10B981" />

        {/* Nụ đào hồng */}
        <circle cx="198" cy="22" r="5" fill="#FB7185" stroke="#E11D48" strokeWidth="1.2" />
        <circle cx="178" cy="66" r="5.2" fill="#FDA4AF" stroke="#E11D48" strokeWidth="1.2" />
        <circle cx="132" cy="108" r="4.6" fill="#FB7185" stroke="#BE123C" strokeWidth="1.2" />

        {/* Hoa Đào lớn 1 */}
        <g transform="translate(58 44)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M0 -3 C-7 -9 -10 -21 0 -24 C10 -21 7 -9 0 -3 Z"
              fill="#FECDD3"
              stroke="#FB7185"
              strokeWidth="1.2"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="4.8" fill="#E11D48" />
          <circle cx="0" cy="0" r="2" fill="#FDE047" />
        </g>

        {/* Hoa Đào vừa 2 */}
        <g transform="translate(134 43) scale(0.84)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M0 -3 C-7 -9 -10 -21 0 -24 C10 -21 7 -9 0 -3 Z"
              fill="#FDA4AF"
              stroke="#F43F5E"
              strokeWidth="1.2"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="4.8" fill="#BE123C" />
          <circle cx="0" cy="0" r="2" fill="#FEF08A" />
        </g>

        {/* Hoa Đào nhỏ 3 */}
        <g transform="translate(96 86) scale(0.7)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <path
              key={deg}
              d="M0 -3 C-7 -9 -10 -21 0 -24 C10 -21 7 -9 0 -3 Z"
              fill="#FFE4E6"
              stroke="#FB7185"
              strokeWidth="1.3"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="4.6" fill="#E11D48" />
        </g>
      </g>
    </svg>
  )
}

/** Pháo hoa vector lấp lánh nhẹ (CSS twinkle, 0 JS loop) */
export function TetFireworkBurst({ className = 'w-16 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <g transform="translate(40 40)">
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, idx) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <line
              x1="0"
              y1="-10"
              x2="0"
              y2={idx % 2 === 0 ? '-31' : '-22'}
              stroke={idx % 2 === 0 ? '#FDE047' : '#FDA4AF'}
              strokeWidth={idx % 2 === 0 ? '2.2' : '1.6'}
              strokeLinecap="round"
            />
            <circle
              cx="0"
              cy={idx % 2 === 0 ? '-35' : '-26'}
              r={idx % 2 === 0 ? '2.4' : '1.7'}
              fill={idx % 2 === 0 ? '#FEF08A' : '#F472B6'}
            />
          </g>
        ))}
        <circle cx="0" cy="0" r="4" fill="#FEF9C3" />
      </g>
    </svg>
  )
}

/** Bao Lì Xì đỏ vàng sang trọng cho mini-game Hái Lộc Đầu Xuân */
export function LuckyEnvelopeSvg({ className = 'w-16 h-20' }: { className?: string }) {
  const uid = useId().replace(/:/g, '')
  const redId = `lixiRed-${uid}`
  const goldId = `lixiGold-${uid}`

  return (
    <svg viewBox="0 0 100 128" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={redId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="55%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Thân bao lì xì */}
      <rect x="8" y="8" width="84" height="112" rx="14" fill={`url(#${redId})`} stroke="#FCD34D" strokeWidth="2.5" />

      {/* Viền chỉ vàng bên trong */}
      <rect x="15" y="15" width="70" height="98" rx="9" stroke="#FDE047" strokeOpacity="0.45" strokeWidth="1.2" />

      {/* Nắp cong bao lì xì */}
      <path d="M10 34 Q50 66 90 34 L90 22 Q90 10 78 10 L22 10 Q10 10 10 22 Z" fill="#B91C1C" />
      <path d="M10 34 Q50 66 90 34" stroke={`url(#${goldId})`} strokeWidth="2.8" fill="none" />

      {/* Đồng xu / Huy hiệu vàng giữa bao */}
      <circle cx="50" cy="54" r="17" fill={`url(#${goldId})`} stroke="#991B1B" strokeWidth="2" />
      <circle cx="50" cy="54" r="12.5" stroke="#B45309" strokeWidth="1.2" strokeDasharray="3 2" />
      <text
        x="50"
        y="59"
        textAnchor="middle"
        fill="#991B1B"
        fontSize="13"
        fontWeight="900"
        fontFamily="var(--font-nunito), sans-serif"
      >
        LỘC
      </text>

      {/* Hoa mai trang trí chân bao */}
      <g transform="translate(50 94) scale(0.45)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d="M0 -4 C-8 -10 -11 -24 0 -28 C11 -24 8 -10 0 -4 Z"
            fill="#FDE047"
            transform={`rotate(${deg})`}
          />
        ))}
        <circle cx="0" cy="0" r="6" fill="#EA580C" />
      </g>
    </svg>
  )
}
