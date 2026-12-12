'use client'

import React, { useId, useState } from 'react'

const LION_CHEERS = [
  'Tùng cheng! Chúc bạn năm mới điểm 10 rực rỡ!',
  'Lân chúc bạn học đâu hiểu đó, tiến bộ mỗi ngày!',
  'Khai bút đầu xuân — Vững căn bản, bứt phá ngay!',
  'Chúc gia đình An Khang – Học sinh Chăm Ngoan!',
  'Bứt phá Toán – KHTN – Anh văn thật xuất sắc nhé!',
]

/**
 * Bé Lân Chibi Múa Xuân siêu dễ thương (Vector SVG thuần + CSS GPU animation)
 * Hỗ trợ 2 phiên bản màu: Lân Đỏ May Mắn ('red') và Lân Vàng Phú Quý ('gold')
 * Hỗ trợ tương tác: bấm vào bé Lân sẽ nhảy vui & hiện bong bóng lời chúc Tết!
 */
export function TetCuteLion({
  variant = 'red',
  animated = true,
  flip = false,
  interactive = true,
  className = 'w-24 h-24',
  onCheer,
}: {
  variant?: 'red' | 'gold'
  animated?: boolean
  flip?: boolean
  interactive?: boolean
  className?: string
  onCheer?: () => void
}) {
  const uid = useId().replace(/:/g, '')
  const [cheerText, setCheerText] = useState('')
  const [cheerIdx, setCheerIdx] = useState(0)
  const [hopping, setHopping] = useState(false)

  const palette =
    variant === 'red'
      ? {
          headLight: '#F87171',
          headMain: '#DC2626',
          headDark: '#991B1B',
          accent: '#FACC15',
          accentLight: '#FEF08A',
          fur: '#FFFBEB',
          furStroke: '#FCD34D',
          horn: '#F59E0B',
          cheek: '#FDA4AF',
          bodyMain: '#EF4444',
          bodyStripe: '#FDE047',
        }
      : {
          headLight: '#FDE047',
          headMain: '#F59E0B',
          headDark: '#B45309',
          accent: '#DC2626',
          accentLight: '#FECACA',
          fur: '#FFFDF5',
          furStroke: '#FB923C',
          horn: '#EF4444',
          cheek: '#FB7185',
          bodyMain: '#F59E0B',
          bodyStripe: '#DC2626',
        }

  const headGradId = `lionHead-${uid}`
  const bodyGradId = `lionBody-${uid}`

  const handleClick = () => {
    if (!interactive) return
    const nextMsg = LION_CHEERS[cheerIdx % LION_CHEERS.length]
    setCheerIdx((i) => i + 1)
    setCheerText(nextMsg)
    setHopping(true)
    onCheer?.()
    window.setTimeout(() => setHopping(false), 650)
    window.setTimeout(() => {
      setCheerText((curr) => (curr === nextMsg ? '' : curr))
    }, 3200)
  }

  const svgElement = (
    <svg
      viewBox="0 0 160 156"
      fill="none"
      className={`w-full h-full drop-shadow-md select-none ${
        flip ? '-scale-x-100' : ''
      }`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={headGradId} cx="46%" cy="38%" r="60%">
          <stop offset="0%" stopColor={palette.headLight} />
          <stop offset="55%" stopColor={palette.headMain} />
          <stop offset="100%" stopColor={palette.headDark} />
        </radialGradient>
        <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.bodyMain} />
          <stop offset="100%" stopColor={palette.headDark} />
        </linearGradient>
      </defs>

      {/* Bóng nền mềm dưới chân Lân co giãn theo nhịp nhún */}
      <ellipse
        cx="82"
        cy="144"
        rx="44"
        ry="7.5"
        fill="#991B1B"
        fillOpacity="0.16"
        className={animated ? 'tet-lion-shadow' : ''}
      />

      {/* Toàn bộ cơ thể bé Lân nhún nhảy múa lân */}
      <g className={animated ? 'tet-lion-dance-body' : ''}>
        {/* Đuôi bông xù vẫy vui phía sau */}
        <g className={animated ? 'tet-lion-tail-wag' : ''}>
          <path
            d="M114 106 C132 100, 144 86, 142 74"
            stroke={palette.bodyMain}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <circle cx="143" cy="70" r="10.5" fill={palette.fur} stroke={palette.furStroke} strokeWidth="2" />
          <circle cx="148" cy="64" r="6" fill={palette.fur} stroke={palette.furStroke} strokeWidth="1.5" />
          <circle cx="137" cy="64" r="5.5" fill={palette.accent} />
        </g>

        {/* Thân áo Lân gấm tròn trịa dễ thương */}
        <path
          d="M52 96 C52 80, 114 80, 122 104 C128 122, 114 134, 90 134 C66 134, 52 122, 52 96 Z"
          fill={`url(#${bodyGradId})`}
          stroke={palette.accent}
          strokeWidth="2.5"
        />

        {/* Vảy gấm vàng lấp lánh trên lưng Lân */}
        <path
          d="M78 100 Q86 108 94 100 M94 100 Q102 108 110 100 M84 111 Q92 119 100 111 M100 111 Q108 119 116 111"
          stroke={palette.bodyStripe}
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
        />

        {/* Viền lông bông mềm chạy dọc gấu áo Lân */}
        <g fill={palette.fur} stroke={palette.furStroke} strokeWidth="1.5">
          <circle cx="66" cy="126" r="7" />
          <circle cx="78" cy="129" r="7.5" />
          <circle cx="91" cy="130" r="7.5" />
          <circle cx="104" cy="128" r="7" />
          <circle cx="114" cy="122" r="6.5" />
        </g>

        {/* Chân trước & chân sau nhún nhịp trống */}
        <g className={animated ? 'tet-lion-paw-left' : ''}>
          <rect
            x="55"
            y="124"
            width="16"
            height="16"
            rx="8"
            fill={palette.accent}
            stroke={palette.headDark}
            strokeWidth="2"
          />
          <circle cx="63" cy="136" r="4" fill={palette.fur} />
        </g>
        <g className={animated ? 'tet-lion-paw-right' : ''}>
          <rect
            x="96"
            y="124"
            width="16"
            height="16"
            rx="8"
            fill={palette.accent}
            stroke={palette.headDark}
            strokeWidth="2"
          />
          <circle cx="104" cy="136" r="4" fill={palette.fur} />
        </g>

        {/* ĐẦU LÂN CHIBI SIÊU DỄ THƯƠNG (lắc lư riêng mềm mại) */}
        <g className={animated ? 'tet-lion-head-bob' : ''}>
          {/* Vòng bờm lông bông trắng-kem ôm quanh đầu */}
          <g fill={palette.fur} stroke={palette.furStroke} strokeWidth="1.8">
            <circle cx="34" cy="64" r="11" />
            <circle cx="38" cy="46" r="11" />
            <circle cx="51" cy="33" r="11" />
            <circle cx="69" cy="28" r="11.5" />
            <circle cx="88" cy="33" r="11" />
            <circle cx="101" cy="46" r="11" />
            <circle cx="105" cy="64" r="11" />
            <circle cx="101" cy="82" r="10.5" />
            <circle cx="88" cy="95" r="10.5" />
            <circle cx="51" cy="95" r="10.5" />
            <circle cx="38" cy="82" r="10.5" />
          </g>

          {/* Đôi tai tròn vẫy vẫy đáng yêu */}
          <g className={animated ? 'tet-lion-ear-left' : ''}>
            <ellipse
              cx="36"
              cy="40"
              rx="13"
              ry="10"
              transform="rotate(-30 36 40)"
              fill={palette.headMain}
              stroke={palette.accent}
              strokeWidth="2.4"
            />
            <ellipse
              cx="37"
              cy="41"
              rx="6.5"
              ry="4.8"
              transform="rotate(-30 37 41)"
              fill={palette.fur}
            />
          </g>
          <g className={animated ? 'tet-lion-ear-right' : ''}>
            <ellipse
              cx="102"
              cy="40"
              rx="13"
              ry="10"
              transform="rotate(30 102 40)"
              fill={palette.headMain}
              stroke={palette.accent}
              strokeWidth="2.4"
            />
            <ellipse
              cx="101"
              cy="41"
              rx="6.5"
              ry="4.8"
              transform="rotate(30 101 41)"
              fill={palette.fur}
            />
          </g>

          {/* Quả cầu lông + Sừng nhỏ dễ thương đỉnh đầu */}
          <path
            d="M62 29 Q69 10 76 29 Z"
            fill={palette.horn}
            stroke={palette.accentLight}
            strokeWidth="2"
          />
          <circle cx="69" cy="14" r="6.5" fill={palette.accent} stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="69" cy="14" r="2.5" fill="#FFFFFF" />

          {/* Khuôn mặt tròn trịa rực rỡ */}
          <ellipse
            cx="69"
            cy="66"
            rx="34"
            ry="30"
            fill={`url(#${headGradId})`}
            stroke={palette.accent}
            strokeWidth="2.6"
          />

          {/* Gương chiếu yêu óng ánh + Hoa văn trán */}
          <circle cx="69" cy="46" r="7" fill={palette.accentLight} stroke={palette.accent} strokeWidth="2.2" />
          <circle cx="69" cy="46" r="3.4" fill="#FFFFFF" />
          <path
            d="M48 49 Q56 42 61 48 M77 48 Q82 42 90 49"
            stroke={palette.accentLight}
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />

          {/* Đôi mắt to long lanh có ánh sao + chớp mắt tự nhiên */}
          <g className={animated ? 'tet-lion-blink' : ''}>
            {/* Mắt trái */}
            <ellipse cx="53" cy="64" rx="9" ry="9.5" fill="#FFFFFF" stroke="#7F1D1D" strokeWidth="1.8" />
            <circle cx="54.5" cy="64.5" r="5.6" fill="#1E1B4B" />
            <circle cx="56.8" cy="61.8" r="2.4" fill="#FFFFFF" />
            <circle cx="52.4" cy="67.2" r="1.2" fill="#FFFFFF" />

            {/* Mắt phải */}
            <ellipse cx="85" cy="64" rx="9" ry="9.5" fill="#FFFFFF" stroke="#7F1D1D" strokeWidth="1.8" />
            <circle cx="83.5" cy="64.5" r="5.6" fill="#1E1B4B" />
            <circle cx="85.8" cy="61.8" r="2.4" fill="#FFFFFF" />
            <circle cx="81.4" cy="67.2" r="1.2" fill="#FFFFFF" />
          </g>

          {/* Lông mày cong trắng bông dễ thương */}
          <path
            d="M42 54 Q52 49 60 54"
            stroke={palette.fur}
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M78 54 Q86 49 96 54"
            stroke={palette.fur}
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Đôi má hồng phấn bầu bĩnh */}
          <ellipse cx="42" cy="75" rx="6" ry="3.8" fill={palette.cheek} fillOpacity="0.85" />
          <ellipse cx="96" cy="75" rx="6" ry="3.8" fill={palette.cheek} fillOpacity="0.85" />

          {/* Mũi tròn to đáng yêu + Nụ cười rạng rỡ */}
          <ellipse
            cx="69"
            cy="73"
            rx="10"
            ry="7"
            fill={palette.accent}
            stroke={palette.headDark}
            strokeWidth="1.8"
          />
          <ellipse cx="66" cy="71" rx="3" ry="1.8" fill="#FFFFFF" fillOpacity="0.7" />

          {/* Miệng cười rộng vui vẻ có chùm râu trắng */}
          <g className={animated ? 'tet-lion-mouth-cheer' : ''}>
            <path
              d="M54 83 Q69 99 84 83 Z"
              fill="#7F1D1D"
              stroke={palette.accent}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M62 89 Q69 94 76 89" fill="#FB7185" />
            {/* Viền râu trắng xù dưới cằm */}
            <circle cx="56" cy="95" r="6" fill={palette.fur} stroke={palette.furStroke} strokeWidth="1.4" />
            <circle cx="69" cy="98" r="7" fill={palette.fur} stroke={palette.furStroke} strokeWidth="1.4" />
            <circle cx="82" cy="95" r="6" fill={palette.fur} stroke={palette.furStroke} strokeWidth="1.4" />
          </g>
        </g>

        {/* Liễn mini nhỏ xinh trước ngực bé Lân (luôn đọc xuôi kể cả khi lật đối xứng) */}
        <g transform="translate(18 96)">
          <rect
            x="0"
            y="0"
            width="28"
            height="28"
            rx="6"
            transform="rotate(-10 14 14)"
            fill="#DC2626"
            stroke="#FACC15"
            strokeWidth="2.2"
          />
          <g transform={flip ? 'translate(28 0) scale(-1 1)' : undefined}>
            <text
              x="14"
              y="18"
              textAnchor="middle"
              transform={flip ? 'rotate(10 14 14)' : 'rotate(-10 14 14)'}
              fill="#FEF08A"
              fontSize="10"
              fontWeight="900"
              fontFamily="var(--font-nunito), sans-serif"
            >
              {variant === 'red' ? 'XUÂN' : 'TÀI'}
            </text>
          </g>
        </g>
      </g>
    </svg>
  )

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {/* Bong bóng lời chúc dễ thương khi bấm vào bé Lân (không bị cắt góc trên điện thoại) */}
      {cheerText && (
        <div className="absolute top-full mt-1 sm:top-auto sm:bottom-full sm:mb-1 left-1/2 -translate-x-1/2 z-30 w-max max-w-[220px] rounded-2xl bg-gradient-to-r from-red-600 to-amber-600 text-amber-50 border-2 border-amber-300 px-3 py-1.5 text-[11px] font-extrabold shadow-lg text-center pointer-events-none animate-float-gentle">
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
          aria-label="Bé Lân múa chúc Tết"
        >
          {svgElement}
        </button>
      ) : (
        svgElement
      )}
    </div>
  )
}
