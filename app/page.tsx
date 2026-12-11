import Link from 'next/link'
import { Phone, Award, Sparkles, GraduationCap, CheckCircle2, ArrowRight, BookOpen } from 'lucide-react'

const TICKER_ITEMS = [
  'Khai giảng liên tục Toán – KHTN – Anh văn từ lớp 6 đến lớp 9',
  'Lớp Anh văn thiếu nhi tương tác vui nhộn, phát âm chuẩn',
  'Chuyên kèm sát học sinh mất căn bản – Lấy lại gốc nhanh chóng',
  'Ghi danh & tư vấn trực tiếp: 0938 274 084',
]

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col justify-between">
      {/* Header gọn gàng */}
      <header className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-3.5 flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="bg-rose-500 border-b-4 border-rose-700 p-2 rounded-2xl text-white shadow-sm">
            <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div>
            <span className="font-black text-lg sm:text-xl text-rose-600 tracking-wide block leading-none">
              THĂNG TIẾN EDU
            </span>
            <span className="text-[11px] font-bold text-slate-500">
              Không gian học tập thông minh
            </span>
          </div>
        </div>

        <Link
          href="/login"
          className="btn-3d btn-3d-primary px-4 sm:px-5 py-2 text-xs sm:text-sm"
        >
          <span>Đăng nhập</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </header>

      {/* Nội dung chính gọn gàng hiển thị ngay above-the-fold */}
      <main className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-2 sm:py-3 text-center space-y-4">
        {/* Huy hiệu nhún nổi nhẹ nhàng */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-100 border-2 border-amber-300 text-amber-900 rounded-full text-xs sm:text-sm font-extrabold shadow-xs animate-float-gentle">
          <Sparkles className="h-4 w-4 text-rose-500 animate-pulse" />
          <span>Uy tín • Tận tâm • Tiến bộ từng ngày</span>
        </div>

        {/* Khung tiêu đề chính với chữ chuyển sắc & ánh sáng lướt chuyên nghiệp */}
        <div className="study-card border-amber-200 p-5 sm:p-6 relative overflow-hidden space-y-3">
          <div className="absolute top-0 right-0 bg-rose-500 text-white text-[11px] sm:text-xs font-extrabold px-3.5 py-1 rounded-bl-2xl inline-flex items-center gap-1.5 shadow-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-200 opacity-80" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-300" />
            </span>
            <span>Tuyển sinh 2026</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight uppercase bg-gradient-to-r from-rose-600 via-orange-500 to-rose-600 bg-clip-text text-transparent animate-text-shimmer pt-1">
            LỚP HỌC THÊM THĂNG TIẾN
          </h1>

          <div className="relative overflow-hidden shine-overlay inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 border-b-4 border-indigo-800 text-white font-black text-base sm:text-xl rounded-2xl uppercase tracking-wide shadow-sm">
            <BookOpen className="h-5 w-5 shrink-0" />
            <span>Nhận dạy kèm Toán – KHTN – Anh</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-0.5">
            <span className="px-3.5 py-1 bg-sky-50 border border-sky-200 text-sky-800 rounded-xl font-extrabold text-sm sm:text-base">
              Từ lớp 6 đến lớp 9
            </span>
            <span className="text-sm sm:text-base font-extrabold text-rose-500 italic">
              &ldquo;Xây lại căn bản – Học chắc từ đầu&rdquo;
            </span>
          </div>

          {/* Dải chữ chạy ngang tinh tế (rê chuột tự dừng) */}
          <div className="marquee-wrap overflow-hidden rounded-xl bg-amber-50/90 border border-amber-200/80 py-1.5 mt-1">
            <div className="marquee-track">
              {[...TICKER_ITEMS, ...TICKER_ITEMS].map((text, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-2 px-4 text-xs font-extrabold text-amber-900 whitespace-nowrap"
                >
                  <Sparkles className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                  <span>{text}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Điểm nổi bật — 2 cột gọn */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-left">
          <div className="study-card border-sky-200 p-4 sm:p-5 flex items-start gap-3.5 hover:-translate-y-0.5 transition">
            <div className="bg-sky-100 text-sky-600 p-2.5 rounded-2xl shrink-0">
              <CheckCircle2 className="h-6 w-6" />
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

          <div className="study-card border-rose-200 p-4 sm:p-5 flex items-start gap-3.5 hover:-translate-y-0.5 transition">
            <div className="bg-rose-100 text-rose-600 p-2.5 rounded-2xl shrink-0">
              <Award className="h-6 w-6" />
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
        <div className="bg-gradient-to-r from-rose-500 via-pink-500 to-orange-400 border-b-4 border-rose-700 text-white p-4 sm:p-5 rounded-3xl shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
          <a href="tel:0938274084" className="flex items-center gap-3 text-left group">
            <div className="bg-white text-rose-500 p-3 rounded-2xl shadow-sm group-hover:scale-105 transition">
              <Phone className="h-6 w-6 animate-phone-ring" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider font-extrabold opacity-90">
                Tư vấn &amp; Ghi danh trực tiếp
              </p>
              <p className="text-xl sm:text-2xl font-black tracking-wide">0938 274 084</p>
            </div>
          </a>

          <Link
            href="/dashboard"
            className="relative overflow-hidden shine-overlay btn-3d btn-3d-amber w-full sm:w-auto px-6 py-3 text-sm sm:text-base"
          >
            <span>Vào Không Gian Học Tập</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>

      <footer className="text-center py-3 text-xs text-slate-500 font-bold">
        © 2026 Lớp Học Thêm Thăng Tiến • Hotline: 0938 274 084
      </footer>
    </div>
  )
}
