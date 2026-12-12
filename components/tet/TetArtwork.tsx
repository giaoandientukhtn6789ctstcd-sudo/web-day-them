import React, { useId } from 'react'

/**
 * Bộ đồ họa Vector SVG thuần siêu nhẹ (< 15KB) cho giao diện Tết Âm Lịch Việt Nam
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

/**
 * Đèn lồng Hội An / Tết Cổ Truyền có lõi phát sáng nhịp thở, quầng hào quang vàng ấm
 * và chuỗi bóng đèn LED mini nhấp nháy trên nắp & đế đèn.
 */
export function TetLantern({
  className = 'w-14 h-24',
  label = 'Xuân',
  animated = true,
}: {
  className?: string
  label?: string
  animated?: boolean
}) {
  const uid = useId().replace(/:/g, '')
  const bodyId = `lanternBody-${uid}`
  const goldId = `lanternGold-${uid}`
  const haloId = `lanternHalo-${uid}`
  const coreId = `lanternCore-${uid}`

  return (
    <svg viewBox="0 0 120 184" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={haloId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.38" />
          <stop offset="78%" stopColor="#EF4444" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={bodyId} cx="50%" cy="44%" r="56%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="28%" stopColor="#FACC15" />
          <stop offset="56%" stopColor="#EF4444" />
          <stop offset="88%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </radialGradient>
        <radialGradient id={coreId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#FEF08A" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="50%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Vòng hào quang phát sáng ấm áp tỏa xung quanh đèn lồng */}
      <circle
        cx="60"
        cy="78"
        r="56"
        fill={`url(#${haloId})`}
        className={animated ? 'tet-lantern-halo' : ''}
      />

      {/* Dây treo */}
      <line x1="60" y1="0" x2="60" y2="34" stroke="#F59E0B" strokeWidth="3.2" />
      <circle cx="60" cy="31" r="4.2" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />

      {/* Nắp trên mạ vàng + 5 hạt đèn LED nhấp nháy so le */}
      <rect x="41" y="34" width="38" height="9" rx="3.5" fill={`url(#${goldId})`} />
      {[45, 52.5, 60, 67.5, 75].map((cx, i) => (
        <circle
          key={cx}
          cx={cx}
          cy="38.5"
          r="2.2"
          fill={i % 2 === 0 ? '#FFFFFF' : '#FEF08A'}
          className={animated ? (i % 2 === 0 ? 'tet-bulb-blink-1' : 'tet-bulb-blink-2') : ''}
        />
      ))}

      {/* Thân đèn lồng đỏ son phát sáng */}
      <ellipse cx="60" cy="78" rx="37" ry="35" fill={`url(#${bodyId})`} />

      {/* Lõi ánh sáng vàng rực nhịp thở bên trong đèn lồng */}
      <ellipse
        cx="60"
        cy="78"
        rx="25"
        ry="24"
        fill={`url(#${coreId})`}
        className={animated ? 'tet-lantern-glow-core' : ''}
      />

      {/* Nan đèn lồng */}
      <ellipse cx="60" cy="78" rx="23" ry="34.5" stroke="#FCD34D" strokeOpacity="0.55" strokeWidth="1.4" />
      <ellipse cx="60" cy="78" rx="10" ry="35" stroke="#FCD34D" strokeOpacity="0.4" strokeWidth="1.2" />

      {/* 4 tia sao sáng nhấp nháy bên ngoài đèn lồng */}
      <g className={animated ? 'tet-bulb-blink-1' : ''}>
        <path d="M18 52 L20 56 L24 58 L20 60 L18 64 L16 60 L12 58 L16 56 Z" fill="#FEF08A" />
        <path d="M102 88 L104 92 L108 94 L104 96 L102 100 L100 96 L96 94 L100 92 Z" fill="#FDE047" />
      </g>
      <g className={animated ? 'tet-bulb-blink-2' : ''}>
        <path d="M102 50 L103.6 53.5 L107 55 L103.6 56.5 L102 60 L100.4 56.5 L97 55 L100.4 53.5 Z" fill="#FFFFFF" />
        <path d="M19 94 L20.5 97 L23.5 98.5 L20.5 100 L19 103 L17.5 100 L14.5 98.5 L17.5 97 Z" fill="#FEF08A" />
      </g>

      {/* Khung thoi vàng giữa đèn */}
      <rect
        x="47"
        y="65"
        width="26"
        height="26"
        rx="3.5"
        transform="rotate(45 60 78)"
        fill="#FEF3C7"
        stroke="#F59E0B"
        strokeWidth="2.2"
      />
      <text
        x="60"
        y="82.5"
        textAnchor="middle"
        fill="#B91C1C"
        fontSize="11.5"
        fontWeight="900"
        fontFamily="var(--font-nunito), sans-serif"
      >
        {label}
      </text>

      {/* Đế dưới mạ vàng + hạt đèn LED nhấp nháy */}
      <rect x="43" y="111" width="34" height="9" rx="3.5" fill={`url(#${goldId})`} />
      {[48, 56, 64, 72].map((cx, i) => (
        <circle
          key={cx}
          cx={cx}
          cy="115.5"
          r="2"
          fill={i % 2 === 0 ? '#FEF08A' : '#FFFFFF'}
          className={animated ? (i % 2 === 0 ? 'tet-bulb-blink-2' : 'tet-bulb-blink-1') : ''}
        />
      ))}

      {/* Nút thắt & Tua rua vàng đỏ */}
      <circle cx="60" cy="127" r="4.8" fill="#F59E0B" />
      <path d="M60 131 L52 174" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M60 131 L56 178" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M60 131 L60 180" stroke="#DC2626" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M60 131 L64 178" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M60 131 L68 174" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

/**
 * Dây Pháo Đỏ Cổ Truyền Việt Nam có hiệu ứng pháo nổ lách tách, chớp sáng cam-vàng
 * và bắn tia lửa + xác pháo đỏ tung tóe ở đuôi pháo!
 */
export function TetFirecrackerString({
  className = 'w-14 h-44',
  animated = true,
  label = 'Tết',
}: {
  className?: string
  animated?: boolean
  label?: string
}) {
  const uid = useId().replace(/:/g, '')
  const redId = `fcRed-${uid}`
  const goldId = `fcGold-${uid}`
  const flashId = `fcFlash-${uid}`

  const crackers = [
    { y: 66, side: -1, rot: -26 },
    { y: 76, side: 1, rot: 26 },
    { y: 88, side: -1, rot: -24 },
    { y: 98, side: 1, rot: 24 },
    { y: 110, side: -1, rot: -26 },
    { y: 120, side: 1, rot: 26 },
    { y: 132, side: -1, rot: -22 },
    { y: 142, side: 1, rot: 22 },
  ]

  return (
    <svg viewBox="0 0 110 230" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={redId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#991B1B" />
          <stop offset="45%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <radialGradient id={flashId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#FEF08A" stopOpacity="0.95" />
          <stop offset="68%" stopColor="#F97316" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Dây treo + Khánh chúc Tết mạ vàng đỏ trên đầu dây pháo */}
      <line x1="55" y1="0" x2="55" y2="16" stroke="#F59E0B" strokeWidth="3" />
      <rect
        x="39"
        y="20"
        width="32"
        height="32"
        rx="4"
        transform="rotate(45 55 36)"
        fill="#DC2626"
        stroke={`url(#${goldId})`}
        strokeWidth="2.8"
      />
      <text
        x="55"
        y="40.5"
        textAnchor="middle"
        fill="#FEF08A"
        fontSize="12"
        fontWeight="900"
        fontFamily="var(--font-nunito), sans-serif"
      >
        {label}
      </text>

      {/* Ngòi trung tâm */}
      <line x1="55" y1="58" x2="55" y2="164" stroke="#F59E0B" strokeWidth="2.8" strokeDasharray="4 2" />

      {/* Chuỗi 8 quả pháo đỏ viền vàng rung nhẹ khi nổ */}
      <g className={animated ? 'tet-cracker-shake' : ''}>
        {crackers.map((c, idx) => (
          <g
            key={idx}
            transform={`translate(${55 + c.side * 15} ${c.y}) rotate(${c.rot})`}
          >
            <rect
              x="-13"
              y="-5"
              width="26"
              height="10"
              rx="3"
              fill={`url(#${redId})`}
              stroke="#FCD34D"
              strokeWidth="1"
            />
            <rect x="-10" y="-5" width="3" height="10" fill={`url(#${goldId})`} />
            <rect x="7" y="-5" width="3" height="10" fill={`url(#${goldId})`} />
          </g>
        ))}
      </g>

      {/* Vùng PHÁO NỔ chớp sáng & bắn tia lửa rực rỡ ở đuôi pháo */}
      <g transform="translate(55 174)">
        {/* Chớp sáng nổ lách tách */}
        <circle
          cx="0"
          cy="0"
          r="34"
          fill={`url(#${flashId})`}
          className={animated ? 'tet-cracker-flash' : ''}
        />

        {/* Ngôi sao nổ 1 (nhịp nhanh 1) */}
        <g className={animated ? 'tet-spark-pop-1' : ''}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <line
                x1="0"
                y1="-7"
                x2="0"
                y2="-24"
                stroke="#FEF08A"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx="0" cy="-29" r="2.6" fill="#FACC15" />
            </g>
          ))}
          <circle cx="0" cy="0" r="8" fill="#FFFFFF" />
        </g>

        {/* Tia lửa phụ & mảnh xác pháo đỏ văng ra (nhịp lệch 2) */}
        <g className={animated ? 'tet-spark-pop-2' : ''}>
          {[22, 67, 112, 157, 202, 247, 292, 337].map((deg, i) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <line
                x1="0"
                y1="-10"
                x2="0"
                y2="-30"
                stroke={i % 2 === 0 ? '#FB923C' : '#FDE047'}
                strokeWidth="2"
                strokeLinecap="round"
              />
              <rect
                x="-2.5"
                y="-38"
                width="5"
                height="4"
                rx="1"
                fill={i % 2 === 0 ? '#EF4444' : '#FDA4AF'}
              />
            </g>
          ))}
        </g>

        {/* Xác pháo đỏ hồng bay lả tả dưới đuôi */}
        <g className={animated ? 'tet-confetti-pop' : ''}>
          <rect x="-24" y="16" width="6" height="4" rx="1" fill="#EF4444" transform="rotate(24 -24 16)" />
          <rect x="18" y="20" width="6" height="4" rx="1" fill="#FACC15" transform="rotate(-18 18 20)" />
          <rect x="-8" y="30" width="5" height="4" rx="1" fill="#FB7185" transform="rotate(40 -8 30)" />
          <rect x="10" y="34" width="6" height="3.5" rx="1" fill="#DC2626" transform="rotate(-32 10 34)" />
        </g>
      </g>
    </svg>
  )
}

/**
 * Dây đèn LED xuân nhấp nháy nhẹ nhàng treo ngang phía trên Trang chủ
 */
export function TetFairyLights({ animated = true }: { animated?: boolean }) {
  const bulbs = [
    { x: 45, y: 19, color: '#FEF08A', glow: '#FACC15', group: 1 },
    { x: 115, y: 27, color: '#FDA4AF', glow: '#FB7185', group: 2 },
    { x: 185, y: 21, color: '#FDE047', glow: '#F59E0B', group: 3 },
    { x: 255, y: 13, color: '#FCA5A5', glow: '#EF4444', group: 1 },
    { x: 325, y: 22, color: '#FEF08A', glow: '#FACC15', group: 2 },
    { x: 395, y: 28, color: '#FDA4AF', glow: '#F43F5E', group: 3 },
    { x: 465, y: 20, color: '#FDE047', glow: '#F59E0B', group: 1 },
    { x: 535, y: 12, color: '#FEF08A', glow: '#FACC15', group: 2 },
    { x: 605, y: 21, color: '#FCA5A5', glow: '#EF4444', group: 3 },
    { x: 675, y: 28, color: '#FDE047', glow: '#F59E0B', group: 1 },
    { x: 745, y: 22, color: '#FDA4AF', glow: '#FB7185', group: 2 },
    { x: 815, y: 13, color: '#FEF08A', glow: '#FACC15', group: 3 },
    { x: 885, y: 22, color: '#FCA5A5', glow: '#EF4444', group: 1 },
    { x: 955, y: 26, color: '#FDE047', glow: '#F59E0B', group: 2 },
  ]

  return (
    <svg
      viewBox="0 0 1000 42"
      preserveAspectRatio="none"
      fill="none"
      className="w-full h-8 sm:h-10 pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Dây uốn lượn mềm mại */}
      <path
        d="M0 6 Q125 36 250 10 T500 10 T750 10 T1000 8"
        stroke="#B45309"
        strokeOpacity="0.65"
        strokeWidth="2"
      />
      {bulbs.map((b, idx) => (
        <g
          key={idx}
          className={
            animated
              ? b.group === 1
                ? 'tet-bulb-blink-1'
                : b.group === 2
                ? 'tet-bulb-blink-2'
                : 'tet-bulb-blink-3'
              : ''
          }
        >
          <circle cx={b.x} cy={b.y} r="10" fill={b.glow} fillOpacity="0.3" />
          <circle cx={b.x} cy={b.y} r="4.5" fill={b.color} />
          <circle cx={b.x} cy={b.y} r="2" fill="#FFFFFF" />
        </g>
      ))}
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

/** Pháo hoa đa tầng vector rực rỡ (hỗ trợ 4 bảng màu lễ hội) */
export function TetFireworkBurst({
  className = 'w-16 h-16',
  palette = 'gold',
}: {
  className?: string
  palette?: 'gold' | 'crimson' | 'peach' | 'emerald'
}) {
  const colors = {
    gold: { primary: '#F59E0B', secondary: '#FACC15', dot: '#FEF08A', inner: '#EF4444' },
    crimson: { primary: '#EF4444', secondary: '#FB7185', dot: '#FDE047', inner: '#F97316' },
    peach: { primary: '#F43F5E', secondary: '#F59E0B', dot: '#FECDD3', inner: '#FACC15' },
    emerald: { primary: '#F59E0B', secondary: '#10B981', dot: '#FEF08A', inner: '#FB7185' },
  }[palette]

  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <g transform="translate(60 60)">
        {/* Vòng tia ngoài 12 cánh rực rỡ */}
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, idx) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <line
              x1="0"
              y1="-14"
              x2="0"
              y2={idx % 2 === 0 ? '-44' : '-34'}
              stroke={idx % 2 === 0 ? colors.primary : colors.secondary}
              strokeWidth={idx % 2 === 0 ? '2.6' : '2'}
              strokeLinecap="round"
            />
            <circle
              cx="0"
              cy={idx % 2 === 0 ? '-51' : '-40'}
              r={idx % 2 === 0 ? '3.1' : '2.2'}
              fill={colors.dot}
            />
          </g>
        ))}

        {/* Tầng tia bên trong 8 cánh xen kẽ */}
        {[15, 60, 105, 150, 195, 240, 285, 330].map((deg) => (
          <g key={`in-${deg}`} transform={`rotate(${deg})`}>
            <line
              x1="0"
              y1="-7"
              x2="0"
              y2="-21"
              stroke={colors.inner}
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="0" cy="-25" r="1.8" fill="#FFFFFF" />
          </g>
        ))}

        {/* Hạt sáng trung tâm */}
        <circle cx="0" cy="0" r="6" fill="#FFFFFF" fillOpacity="0.95" />
        <circle cx="0" cy="0" r="10" fill={colors.dot} fillOpacity="0.4" />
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
