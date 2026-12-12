'use client'

import React, { useEffect, useState } from 'react'
import { Sparkles, X, Gift } from 'lucide-react'
import {
  DaoBlossomIcon,
  LuckyEnvelopeSvg,
  MaiBlossomIcon,
  TetFireworkBurst,
} from '@/components/tet/TetArtwork'

interface LuckyWish {
  title: string
  wish: string
  charm: string
}

const LUCKY_WISHES: LuckyWish[] = [
  {
    title: 'Lộc Trạng Nguyên',
    wish: 'Chúc em năm mới trí tuệ khai thông, gặp bài khó hóa dễ, điểm 9 điểm 10 nối tiếp nhau!',
    charm: 'Bút Ngọc Khai Xuân',
  },
  {
    title: 'Lộc Khai Bút',
    wish: 'Mỗi trang bài tập em hoàn thành hôm nay là một viên gạch xây nên tương lai rực rỡ!',
    charm: '+100% Động Lực Học',
  },
  {
    title: 'Lộc Vững Căn Bản',
    wish: 'Học chắc từ gốc, hiểu sâu từng dạng bài — kiên trì mỗi ngày chắc chắn sẽ bứt phá ngoạn mục!',
    charm: 'Hoa Mai Vàng May Mắn',
  },
  {
    title: 'Lộc Toán Học Tinh Anh',
    wish: 'Chúc em tư duy sắc bén, tính toán chuẩn xác, chinh phục gọn gàng mọi bài Toán khó!',
    charm: 'Ngôi Sao Tư Duy',
  },
  {
    title: 'Lộc Anh Văn Tỏa Sáng',
    wish: 'Chúc em phát âm chuẩn đẹp, nhớ từ vựng siêu nhanh và tự tin giao tiếp tiếng Anh mỗi ngày!',
    charm: 'Cánh Đào Rạng Rỡ',
  },
  {
    title: 'Lộc KHTN Sáng Tạo',
    wish: 'Chúc em luôn giữ sự tò mò khám phá, nắm vững Lý – Hóa – Sinh và đạt kết quả thật cao!',
    charm: 'Tia Sáng Tri Thức',
  },
  {
    title: 'Lộc Chuyên Cần',
    wish: 'Đi học đều đặn, nộp bài đúng hạn — bí quyết vàng giúp em luôn dẫn đầu bảng vàng thi đua!',
    charm: 'Huy Hiệu Chăm Ngoan',
  },
  {
    title: 'Lộc Bứt Phá Mùa Xuân',
    wish: 'Năm mới tinh thần mới! Chúc em vượt qua mọi giới hạn của bản thân và tự hào về thành tích của mình!',
    charm: 'Pháo Hoa Chiến Thắng',
  },
  {
    title: 'Lộc Tập Trung Cao Độ',
    wish: 'Chỉ cần tập trung trọn vẹn 30 phút làm bài mỗi tối, kiến thức sẽ ở lại với em thật lâu!',
    charm: 'Kim Chỉ Nam Học Giỏi',
  },
  {
    title: 'Lộc Tự Tin Tiến Bước',
    wish: 'Đừng ngại hỏi thầy cô khi chưa hiểu — mỗi câu hỏi hay là một bước tiến gần hơn tới điểm 10!',
    charm: 'Lộc Xuân An Khang',
  },
]

const BURST_PARTICLES = [
  { tx: '-115px', ty: '-85px', color: '#FDE047', size: 10 },
  { tx: '-60px', ty: '-120px', color: '#FDA4AF', size: 11 },
  { tx: '0px', ty: '-130px', color: '#FACC15', size: 9 },
  { tx: '65px', ty: '-118px', color: '#FB7185', size: 11 },
  { tx: '118px', ty: '-80px', color: '#FEF08A', size: 10 },
  { tx: '132px', ty: '-15px', color: '#F59E0B', size: 9 },
  { tx: '115px', ty: '55px', color: '#FDA4AF', size: 10 },
  { tx: '68px', ty: '105px', color: '#FACC15', size: 11 },
  { tx: '0px', ty: '122px', color: '#FEF08A', size: 9 },
  { tx: '-70px', ty: '104px', color: '#FB7185', size: 11 },
  { tx: '-118px', ty: '52px', color: '#FDE047', size: 10 },
  { tx: '-132px', ty: '-18px', color: '#F59E0B', size: 9 },
  { tx: '-88px', ty: '-40px', color: '#FFFFFF', size: 7 },
  { tx: '88px', ty: '-42px', color: '#FFFFFF', size: 7 },
  { tx: '42px', ty: '72px', color: '#FEF08A', size: 8 },
  { tx: '-44px', ty: '70px', color: '#FDA4AF', size: 8 },
]

const STORAGE_PREFIX = 'tt_tet_lixi_daily_'

function getTodayKey() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${STORAGE_PREFIX}${y}-${m}-${d}`
}

export function LuckyEnvelopeWidget({ studentName }: { studentName?: string }) {
  const [todayKey, setTodayKey] = useState('')
  const [openedWishIndex, setOpenedWishIndex] = useState<number | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [showBurst, setShowBurst] = useState(false)

  // Khởi tạo ngày hôm nay bên trong useEffect để an toàn tuyệt đối với Next.js 16 prerender
  useEffect(() => {
    const key = getTodayKey()
    setTodayKey(key)
    try {
      const saved = localStorage.getItem(key)
      if (saved !== null) {
        const idx = Number.parseInt(saved, 10)
        if (!Number.isNaN(idx) && idx >= 0 && idx < LUCKY_WISHES.length) {
          setOpenedWishIndex(idx)
        }
      }
    } catch {
      // Bỏ qua nếu storage bị chặn
    }
  }, [])

  const handleOpenEnvelope = () => {
    let idx = openedWishIndex
    if (idx === null) {
      idx = Math.floor(Math.random() * LUCKY_WISHES.length)
      setOpenedWishIndex(idx)
      if (todayKey) {
        try {
          localStorage.setItem(todayKey, String(idx))
        } catch {
          // Bỏ qua
        }
      }
    }
    setModalOpen(true)
    setShowBurst(true)
    window.setTimeout(() => setShowBurst(false), 1250)
  }

  const activeWish = openedWishIndex !== null ? LUCKY_WISHES[openedWishIndex] : null

  return (
    <>
      {/* Thẻ Hái Lộc Bao Lì Xì gọn đẹp, 0 gọi Database */}
      <div className="tet-royal-card p-3.5 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 relative overflow-hidden">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={handleOpenEnvelope}
            className="shrink-0 cursor-pointer focus:outline-none group"
            aria-label="Mở Bao Lì Xì Đầu Xuân"
          >
            <LuckyEnvelopeSvg
              className={`w-12 h-15 sm:w-14 sm:h-17 drop-shadow-md transition group-hover:scale-105 ${
                activeWish ? '' : 'tet-envelope-wiggle'
              }`}
            />
          </button>

          <div className="text-left">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-red-700 bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-full">
              <Gift className="h-3.5 w-3.5 text-red-600" />
              <span>Hái Lộc Đầu Xuân Mỗi Ngày</span>
            </div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 mt-1">
              {activeWish
                ? `Hôm nay bạn đã nhận: ${activeWish.title}!`
                : 'Mở Bao Lì Xì Tri Thức hôm nay của bạn!'}
            </h3>
            <p className="text-xs text-slate-600 font-semibold">
              {activeWish
                ? `“${activeWish.wish}”`
                : 'Nhận ngay lời chúc học giỏi & bùa may mắn hoàn thành xuất sắc bài tập.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenEnvelope}
          className="btn-3d btn-3d-tet-gold relative overflow-hidden shine-overlay px-4 py-2.5 text-xs sm:text-sm shrink-0 w-full sm:w-auto"
        >
          <Sparkles className="h-4 w-4 text-red-700" />
          <span>{activeWish ? 'Xem lại Quẻ Lộc' : 'Mở Lì Xì Ngay'}</span>
        </button>
      </div>

      {/* Modal Thiệp Lì Xì Hoàng Gia khi học sinh bấm mở */}
      {modalOpen && activeWish && (
        <div
          className="fixed inset-0 z-50 bg-red-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Quẻ Lộc Học Tập Đầu Xuân"
        >
          <div
            className="tet-royal-banner max-w-md w-full rounded-3xl p-6 text-center text-white relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Hiệu ứng pháo hoa giấy bung tỏa 1.15s */}
            {showBurst && (
              <div className="pointer-events-none absolute inset-0 z-20" aria-hidden="true">
                {BURST_PARTICLES.map((p, idx) => (
                  <span
                    key={idx}
                    className="tet-burst-particle rounded-full"
                    style={
                      {
                        width: `${p.size}px`,
                        height: `${p.size}px`,
                        backgroundColor: p.color,
                        '--tx': p.tx,
                        '--ty': p.ty,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
            )}

            <TetFireworkBurst className="pointer-events-none absolute -top-3 -left-3 w-20 h-20 opacity-45 tet-firework-twinkle" />
            <TetFireworkBurst className="pointer-events-none absolute -bottom-3 -right-3 w-20 h-20 opacity-45 tet-firework-twinkle" />

            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-3.5 right-3.5 h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 text-amber-100 flex items-center justify-center cursor-pointer z-10"
              aria-label="Đóng thiệp lì xì"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative z-10 space-y-3.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/60 text-amber-200 text-xs font-extrabold">
                <MaiBlossomIcon className="h-4 w-4" />
                <span>Lì Xì Tri Thức Thăng Tiến</span>
                <DaoBlossomIcon className="h-4 w-4" />
              </div>

              <div className="flex justify-center">
                <LuckyEnvelopeSvg className="w-20 h-24 drop-shadow-lg" />
              </div>

              <div>
                <p className="font-tet-script text-2xl text-amber-200">
                  {studentName ? `Gửi ${studentName}` : 'Chúc Mừng Năm Mới'}
                </p>
                <h2 className="text-2xl sm:text-3xl font-black tet-gold-shimmer mt-0.5">
                  {activeWish.title}
                </h2>
              </div>

              <p className="text-sm sm:text-base font-bold text-amber-50 leading-relaxed bg-black/15 rounded-2xl p-4 border border-amber-300/30">
                &ldquo;{activeWish.wish}&rdquo;
              </p>

              <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-300 text-red-900 font-black text-xs shadow-sm">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Bùa may mắn: {activeWish.charm}</span>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-3d btn-3d-tet-gold w-full py-2.5 text-sm"
                >
                  <span>Nhận Lộc &amp; Học Ngay Thôi!</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
