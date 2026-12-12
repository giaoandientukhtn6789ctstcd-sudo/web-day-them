'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Phone,
  Award,
  Sparkles,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  BookOpen,
} from 'lucide-react'
import { useTheme } from '@/components/theme/ThemeProvider'
import {
  DaoBlossomIcon,
  DaoBranchSvg,
  MaiBlossomIcon,
  MaiBranchSvg,
  TetFairyLights,
  TetFirecrackerString,
  TetFireworkBurst,
  TetLantern,
} from '@/components/tet/TetArtwork'
import { TetFireworkShow } from '@/components/tet/TetFireworkShow'
import { TetCuteLion } from '@/components/tet/TetCuteLion'

const BASE_TICKER_ITEMS = [
  'Khai giảng liên tục Toán – KHTN – Anh văn từ lớp 6 đến lớp 9',
  'Lớp Anh văn thiếu nhi tương tác vui nhộn, phát âm chuẩn',
  'Chuyên kèm sát học sinh mất căn bản – Lấy lại gốc nhanh chóng',
  'Ghi danh & tư vấn trực tiếp: 0938 274 084',
]

const LEFT_COUPLET = ['XUÂN', 'SANG', 'TRÍ', 'TUỆ', 'MỞ']
const RIGHT_COUPLET = ['TẾT', 'ĐẾN', 'THÀNH', 'TÍCH', 'CAO']

export default function HomePage() {
  const { isTet, greeting, effectsEnabled } = useTheme()
  const [salvoKey, setSalvoKey] = useState(0)

  const triggerFireworks = () => {
    setSalvoKey((prev) => prev + 1)
  }

  const tickerItems = isTet
    ? [
        `${greeting} — Chúc các em học sinh chăm ngoan, học giỏi, bứt phá điểm 10!`,
        ...BASE_TICKER_ITEMS,
      ]
    : BASE_TICKER_ITEMS

  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-x-hidden">
      {/* Không khí Tết: Dây đèn LED xuân, Pháo hoa nở bung, Đèn lồng phát sáng, Dây pháo nổ & Câu đối */}
      {isTet && (
        <>
          <div className="h-1.5 w-full bg-gradient-to-r from-red-800 via-amber-400 to-red-800 shrink-0 relative z-20" />

          {/* Dây đèn LED nhấp nháy vắt ngang phía trên */}
          <div className="pointer-events-none fixed top-1 left-0 right-0 z-20">
            <TetFairyLights animated={effectsEnabled} />
          </div>

          {/* Màn pháo hoa nở bung đa tầng trên nền trời xuân */}
          <TetFireworkShow enabled={effectsEnabled} salvoKey={salvoKey} />

          {/* Đôi đèn lồng phát sáng + đèn LED nhấp nháy đung đưa 2 góc trên */}
          <div
            className={`pointer-events-none fixed top-1 left-0.5 sm:left-3 lg:left-6 z-20 opacity-95 ${
              effectsEnabled ? 'tet-lantern-sway' : ''
            }`}
            aria-hidden="true"
          >
            <TetLantern
              className="w-12 h-20 sm:w-16 sm:h-26 lg:w-20 lg:h-30"
              label="Xuân"
              animated={effectsEnabled}
            />
          </div>
          <div
            className={`pointer-events-none fixed top-1 right-0.5 sm:right-3 lg:right-6 z-20 opacity-95 ${
              effectsEnabled ? 'tet-lantern-sway-alt' : ''
            }`}
            aria-hidden="true"
          >
            <TetLantern
              className="w-12 h-20 sm:w-16 sm:h-26 lg:w-20 lg:h-30"
              label="Phúc"
              animated={effectsEnabled}
            />
          </div>

          {/* Đôi dây pháo đỏ nổ bắn tia lửa 2 bên (bấm vào để bắn thêm tràng pháo hoa!) */}
          <button
            type="button"
            onClick={triggerFireworks}
            title="Bấm để bắn thêm pháo hoa chào xuân!"
            className="hidden sm:block fixed top-26 lg:top-30 xl:top-5 left-2 lg:left-5 xl:left-24 z-20 cursor-pointer hover:scale-105 transition focus:outline-none"
          >
            <TetFirecrackerString
              className="w-12 h-32 lg:w-14 lg:h-38"
              label="Tết"
              animated={effectsEnabled}
            />
          </button>
          <button
            type="button"
            onClick={triggerFireworks}
            title="Bấm để bắn thêm pháo hoa chào xuân!"
            className="hidden sm:block fixed top-26 lg:top-30 xl:top-5 right-2 lg:right-5 xl:right-24 z-20 cursor-pointer hover:scale-105 transition focus:outline-none"
          >
            <TetFirecrackerString
              className="w-12 h-32 lg:w-14 lg:h-38"
              label="Lộc"
              animated={effectsEnabled}
            />
          </button>

          {/* Đôi câu đối Tết truyền thống 2 bên (màn hình rộng xl trở lên) */}
          <aside
            className="pointer-events-none hidden xl:flex fixed left-5 top-[58%] -translate-y-1/2 z-10 flex-col items-center"
            aria-hidden="true"
          >
            <div className="w-14 h-2.5 rounded-full bg-gradient-to-r from-amber-600 via-yellow-300 to-amber-600 shadow" />
            <div className="tet-couplet rounded-xl px-3 py-4 flex flex-col items-center gap-2">
              <MaiBlossomIcon className="h-5 w-5" />
              {LEFT_COUPLET.map((word) => (
                <span
                  key={word}
                  className="text-[13px] font-black tracking-wider text-amber-200 drop-shadow-xs leading-tight"
                >
                  {word}
                </span>
              ))}
              <DaoBlossomIcon className="h-5 w-5" />
            </div>
            <div className="w-14 h-2.5 rounded-full bg-gradient-to-r from-amber-600 via-yellow-300 to-amber-600 shadow" />
            <div className="w-1 h-7 bg-gradient-to-b from-amber-400 to-red-600 rounded-b-full" />
          </aside>

          <aside
            className="pointer-events-none hidden xl:flex fixed right-5 top-[58%] -translate-y-1/2 z-10 flex-col items-center"
            aria-hidden="true"
          >
            <div className="w-14 h-2.5 rounded-full bg-gradient-to-r from-amber-600 via-yellow-300 to-amber-600 shadow" />
            <div className="tet-couplet rounded-xl px-3 py-4 flex flex-col items-center gap-2">
              <DaoBlossomIcon className="h-5 w-5" />
              {RIGHT_COUPLET.map((word) => (
                <span
                  key={word}
                  className="text-[13px] font-black tracking-wider text-amber-200 drop-shadow-xs leading-tight"
                >
                  {word}
                </span>
              ))}
              <MaiBlossomIcon className="h-5 w-5" />
            </div>
            <div className="w-14 h-2.5 rounded-full bg-gradient-to-r from-amber-600 via-yellow-300 to-amber-600 shadow" />
            <div className="w-1 h-7 bg-gradient-to-b from-amber-400 to-red-600 rounded-b-full" />
          </aside>
        </>
      )}

      {/* Header gọn gàng */}
      <header className="max-w-5xl mx-auto w-full px-12 sm:px-20 lg:px-6 pt-5 pb-3 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-2.5">
          <div
            className={`relative p-2 rounded-2xl text-white shadow-sm ${
              isTet
                ? 'bg-gradient-to-br from-red-600 to-red-700 border-b-4 border-amber-500'
                : 'bg-rose-500 border-b-4 border-rose-700'
            }`}
          >
            <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6" />
            {isTet && (
              <MaiBlossomIcon className="h-4 w-4 absolute -top-1.5 -right-1.5 drop-shadow-xs" />
            )}
          </div>
          <div>
            <span
              className={`font-black text-base sm:text-xl tracking-wide block leading-none ${
                isTet ? 'text-red-700' : 'text-rose-600'
              }`}
            >
              THĂNG TIẾN EDU
            </span>
            <span
              className={`text-[11px] font-bold ${isTet ? 'text-amber-800' : 'text-slate-500'}`}
            >
              {isTet ? 'Mùa xuân tri thức • Học tập thông minh' : 'Không gian học tập thông minh'}
            </span>
          </div>
        </div>

        <Link
          href="/login"
          className={`btn-3d btn-3d-primary px-3.5 sm:px-5 py-2 text-xs sm:text-sm ${
            isTet ? 'relative overflow-hidden shine-overlay' : ''
          }`}
        >
          <span>Đăng nhập</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      {/* Nội dung chính gọn gàng hiển thị ngay above-the-fold */}
      <main className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-2 sm:py-3 text-center space-y-4 relative z-10">
        {/* Huy hiệu nhún nổi chúc Tết + Nút bắn pháo hoa vui nhộn */}
        {isTet ? (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-red-700 via-red-600 to-amber-600 border-2 border-amber-300 text-amber-100 rounded-full text-xs sm:text-sm font-extrabold shadow-md animate-float-gentle">
              <MaiBlossomIcon className="h-4 w-4 shrink-0" />
              <span className="tet-gold-shimmer font-black">{greeting}</span>
              <DaoBlossomIcon className="h-4 w-4 shrink-0" />
            </div>

            {effectsEnabled && (
              <button
                type="button"
                onClick={triggerFireworks}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-100 hover:bg-amber-200 border-2 border-amber-300 text-red-800 text-xs font-black shadow-xs transition cursor-pointer active:scale-95"
                title="Bấm để bắn tràng pháo hoa chào năm mới!"
              >
                <Sparkles className="h-3.5 w-3.5 text-red-600" />
                <span>Bắn pháo hoa</span>
              </button>
            )}
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-100 border-2 border-amber-300 text-amber-900 rounded-full text-xs sm:text-sm font-extrabold shadow-xs animate-float-gentle">
            <Sparkles className="h-4 w-4 text-rose-500 animate-pulse" />
            <span>Uy tín • Tận tâm • Tiến bộ từng ngày</span>
          </div>
        )}

        {/* Khung tiêu đề chính — Thiệp Xuân Hoàng Gia khi bật Tết */}
        <div
          className={`${
            isTet ? 'tet-royal-card' : 'study-card border-amber-200'
          } p-5 sm:p-7 relative overflow-hidden space-y-3`}
        >
          {isTet ? (
            <>
              {/* Cành Mai Vàng góc trái & Cành Đào Phai góc phải */}
              <MaiBranchSvg className="pointer-events-none absolute -top-2 -left-3 w-28 h-20 sm:w-44 sm:h-32 opacity-90" />
              <DaoBranchSvg className="pointer-events-none absolute -top-2 -right-3 w-28 h-20 sm:w-44 sm:h-32 opacity-90" />

              {/* Dây pháo nổ mini 2 bên dành riêng cho màn hình điện thoại */}
              <div
                className="pointer-events-none sm:hidden absolute top-14 -left-1 opacity-85"
                aria-hidden="true"
              >
                <TetFirecrackerString className="w-8 h-22" label="Tết" animated={effectsEnabled} />
              </div>
              <div
                className="pointer-events-none sm:hidden absolute top-14 -right-1 opacity-85"
                aria-hidden="true"
              >
                <TetFirecrackerString className="w-8 h-22" label="Lộc" animated={effectsEnabled} />
              </div>

              {/* Pháo hoa vector đa sắc lấp lánh nhẹ trong nền thiệp */}
              <TetFireworkBurst
                palette="gold"
                className={`pointer-events-none hidden sm:block absolute top-14 left-10 w-16 h-16 opacity-75 ${
                  effectsEnabled ? 'tet-firework-twinkle' : ''
                }`}
              />
              <TetFireworkBurst
                palette="crimson"
                className={`pointer-events-none hidden sm:block absolute top-14 right-10 w-16 h-16 opacity-70 ${
                  effectsEnabled ? 'tet-firework-twinkle' : ''
                }`}
              />

              {/* Bé Lân Chibi múa vui dành riêng cho màn hình điện thoại (nằm gọn trên tiêu đề) */}
              <div className="sm:hidden flex justify-center -mb-2 relative z-10">
                <TetCuteLion
                  variant="red"
                  animated={effectsEnabled}
                  className="w-20 h-20"
                  onCheer={triggerFireworks}
                />
              </div>

              <p className="font-tet-script text-xl sm:text-2xl text-red-600 font-bold tracking-wide relative z-10 pt-1">
                Khai Bút Đầu Xuân — Vạn Sự Hanh Thông
              </p>
            </>
          ) : (
            <div className="absolute top-0 right-0 bg-rose-500 text-white text-[11px] sm:text-xs font-extrabold px-3.5 py-1 rounded-bl-2xl inline-flex items-center gap-1.5 shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-200 opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300" />
              </span>
              <span>Tuyển sinh 2026</span>
            </div>
          )}

          {/* Cặp Song Lân Chibi Đỏ - Vàng múa đối xứng 2 bên trên máy tính / tablet */}
          <div className="relative z-10 flex items-center justify-center gap-2 sm:gap-5">
            {isTet && (
              <div className="hidden sm:flex shrink-0">
                <TetCuteLion
                  variant="red"
                  animated={effectsEnabled}
                  flip
                  className="w-24 h-24 md:w-28 md:h-28"
                  onCheer={triggerFireworks}
                />
              </div>
            )}

            <div className="space-y-3 min-w-0">
              <h1
                className={`text-2xl sm:text-4xl font-black tracking-tight uppercase bg-clip-text text-transparent animate-text-shimmer ${
                  isTet
                    ? 'bg-gradient-to-r from-red-700 via-amber-500 to-red-700 drop-shadow-xs'
                    : 'bg-gradient-to-r from-rose-600 via-orange-500 to-rose-600 pt-1'
                }`}
              >
                LỚP HỌC THÊM THĂNG TIẾN
              </h1>

              <div
                className={`relative overflow-hidden shine-overlay inline-flex items-center gap-2 px-5 py-2.5 font-black text-base sm:text-xl rounded-2xl uppercase tracking-wide shadow-md ${
                  isTet
                    ? 'bg-gradient-to-r from-red-700 via-red-600 to-rose-600 border-2 border-amber-300 border-b-4 border-b-amber-500 text-amber-100'
                    : 'bg-indigo-600 border-b-4 border-indigo-800 text-white'
                }`}
              >
                <BookOpen className="h-5 w-5 shrink-0 text-amber-200" />
                <span>Nhận dạy kèm Toán – KHTN – Anh</span>
              </div>
            </div>

            {isTet && (
              <div className="hidden sm:flex shrink-0">
                <TetCuteLion
                  variant="gold"
                  animated={effectsEnabled}
                  className="w-24 h-24 md:w-28 md:h-28"
                  onCheer={triggerFireworks}
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-0.5 relative z-10">
            <span
              className={`px-3.5 py-1 rounded-xl font-extrabold text-sm sm:text-base ${
                isTet
                  ? 'bg-amber-100/90 border border-amber-300 text-red-800'
                  : 'bg-sky-50 border border-sky-200 text-sky-800'
              }`}
            >
              Từ lớp 6 đến lớp 9
            </span>
            <span
              className={`text-sm sm:text-base font-extrabold italic ${
                isTet ? 'text-red-600' : 'text-rose-500'
              }`}
            >
              &ldquo;Xây lại căn bản – Học chắc từ đầu&rdquo;
            </span>
          </div>

          {/* Dải chữ chạy ngang tinh tế (rê chuột tự dừng) */}
          <div
            className={`marquee-wrap overflow-hidden rounded-xl py-1.5 mt-1 relative z-10 ${
              isTet
                ? 'bg-gradient-to-r from-red-50 via-amber-50 to-rose-50 border border-amber-300/90'
                : 'bg-amber-50/90 border border-amber-200/80'
            }`}
          >
            <div className="marquee-track">
              {[...tickerItems, ...tickerItems].map((text, idx) => (
                <span
                  key={idx}
                  className={`inline-flex items-center gap-2 px-4 text-xs font-extrabold whitespace-nowrap ${
                    isTet ? 'text-red-900' : 'text-amber-900'
                  }`}
                >
                  {isTet ? (
                    idx % 2 === 0 ? (
                      <MaiBlossomIcon className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <DaoBlossomIcon className="h-3.5 w-3.5 shrink-0" />
                    )
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                  )}
                  <span>{text}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Điểm nổi bật — 2 cột gọn gàng dễ đọc */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-left">
          <div
            className={`study-card p-4 sm:p-5 flex items-start gap-3.5 hover:-translate-y-0.5 transition relative overflow-hidden ${
              isTet ? 'border-amber-300' : 'border-sky-200'
            }`}
          >
            <div
              className={`p-2.5 rounded-2xl shrink-0 ${
                isTet ? 'bg-amber-100 text-red-700' : 'bg-sky-100 text-sky-600'
              }`}
            >
              {isTet ? <MaiBlossomIcon className="h-6 w-6" /> : <CheckCircle2 className="h-6 w-6" />}
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">
                Lớp Anh văn thiếu nhi
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                Chương trình tương tác vui nhộn, phát âm chuẩn và phản xạ tự nhiên.
              </p>
            </div>
          </div>

          <div
            className={`study-card p-4 sm:p-5 flex items-start gap-3.5 hover:-translate-y-0.5 transition relative overflow-hidden ${
              isTet ? 'border-rose-300' : 'border-rose-200'
            }`}
          >
            <div
              className={`p-2.5 rounded-2xl shrink-0 ${
                isTet ? 'bg-rose-100 text-rose-600' : 'bg-rose-100 text-rose-600'
              }`}
            >
              {isTet ? <DaoBlossomIcon className="h-6 w-6" /> : <Award className="h-6 w-6" />}
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">
                Chuyên kèm học sinh mất căn bản
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-medium mt-0.5">
                Lộ trình riêng biệt, kiên trì kèm cặp giúp học sinh lấy lại gốc nhanh chóng.
              </p>
            </div>
          </div>
        </div>

        {/* Hotline & CTA nổi bật */}
        <div
          className={`relative overflow-hidden text-white p-4 sm:p-5 rounded-3xl shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 ${
            isTet
              ? 'tet-royal-banner'
              : 'bg-gradient-to-r from-rose-500 via-pink-500 to-orange-400 border-b-4 border-rose-700'
          }`}
        >
          {isTet && (
            <>
              <TetFireworkBurst
                palette="gold"
                className={`pointer-events-none absolute -right-4 -top-4 w-24 h-24 opacity-45 ${
                  effectsEnabled ? 'tet-firework-twinkle' : ''
                }`}
              />
              <TetFireworkBurst
                palette="peach"
                className={`pointer-events-none hidden sm:block absolute left-1/3 -bottom-6 w-20 h-20 opacity-35 ${
                  effectsEnabled ? 'tet-firework-twinkle' : ''
                }`}
              />
            </>
          )}

          <a href="tel:0938274084" className="flex items-center gap-3 text-left group relative z-10">
            <div
              className={`p-3 rounded-2xl shadow-sm group-hover:scale-105 transition ${
                isTet
                  ? 'bg-amber-100 text-red-700 border-2 border-amber-300'
                  : 'bg-white text-rose-500'
              }`}
            >
              <Phone className="h-6 w-6 animate-phone-ring" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-extrabold text-amber-100/95">
                Tư vấn &amp; Ghi danh trực tiếp
              </p>
              <p className="text-xl sm:text-2xl font-black tracking-wide text-white">
                0938 274 084
              </p>
            </div>
          </a>

          <Link
            href="/dashboard"
            className={`relative z-10 overflow-hidden shine-overlay btn-3d w-full sm:w-auto px-6 py-3 text-sm sm:text-base ${
              isTet ? 'btn-3d-tet-gold' : 'btn-3d-amber'
            }`}
          >
            {isTet && <MaiBlossomIcon className="h-4 w-4 shrink-0" />}
            <span>{isTet ? 'Khai Xuân Vào Học Ngay' : 'Vào Không Gian Học Tập'}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <footer
        className={`text-center py-3 px-4 text-xs font-bold relative z-10 ${
          isTet ? 'text-red-900/75' : 'text-slate-500'
        }`}
      >
        {isTet ? (
          <span className="inline-flex items-center justify-center flex-wrap gap-1.5">
            <MaiBlossomIcon className="h-3.5 w-3.5" />
            <span>
              © 2026 Lớp Học Thêm Thăng Tiến • Chúc Quý Phụ Huynh &amp; Học Sinh Năm Mới An Khang –
              Học Giỏi • Hotline: 0938 274 084
            </span>
            <DaoBlossomIcon className="h-3.5 w-3.5" />
          </span>
        ) : (
          '© 2026 Lớp Học Thêm Thăng Tiến • Hotline: 0938 274 084'
        )}
      </footer>
    </div>
  )
}
