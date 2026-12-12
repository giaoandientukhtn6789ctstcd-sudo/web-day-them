'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  BookOpen,
  Trophy,
  LogOut,
  Calendar,
  Bell,
  Sparkles,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronRight,
} from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { StatCardSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'
import { useTheme } from '@/components/theme/ThemeProvider'
import {
  DaoBlossomIcon,
  MaiBlossomIcon,
  TetFirecrackerString,
  TetFireworkBurst,
  TetLantern,
} from '@/components/tet/TetArtwork'
import { LuckyEnvelopeWidget } from '@/components/tet/LuckyEnvelopeWidget'
import { TetCuteLion } from '@/components/tet/TetCuteLion'

interface StudentOverviewData {
  user: {
    id: string
    student_code: string
    full_name: string
    role: string
  }
  stats: {
    totalAssignments: number
    submittedAssignments: number
    pendingAssignments: number
    needResubmitCount: number
    presentCount: number
    lateCount: number
    absentCount: number
    unreadNotifications: number
    leaderboardPublic: boolean
    classNames: string[]
  }
}

export default function StudentDashboard() {
  const [data, setData] = useState<StudentOverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const router = useRouter()
  const { isTet, greeting, effectsEnabled } = useTheme()

  const loadOverview = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await apiFetch<StudentOverviewData>('/api/student/overview')
      setData(res)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login')
        return
      }
      setErrorMsg(err instanceof ApiError ? err.message : 'Không thể tải dữ liệu học tập.')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    loadOverview()
  }, [loadOverview])

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' })
    } catch {
      // Bỏ qua lỗi mạng khi đăng xuất
    } finally {
      try {
        localStorage.removeItem('currentUser')
      } catch {
        // Bỏ qua
      }
      router.replace('/login')
      router.refresh()
    }
  }

  const stats = data?.stats
  const progressPercent =
    stats && stats.totalAssignments > 0
      ? Math.round((stats.submittedAssignments / stats.totalAssignments) * 100)
      : 0

  const totalSessions = stats ? stats.presentCount + stats.lateCount + stats.absentCount : 0
  const attendancePercent =
    totalSessions > 0 && stats
      ? Math.round(((stats.presentCount + stats.lateCount) / totalSessions) * 100)
      : 100

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header gọn gàng hiển thị tức thì */}
        <header className="study-card p-4 sm:p-5 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`relative h-12 w-12 border-b-4 rounded-2xl flex items-center justify-center font-black text-xl shrink-0 ${
                isTet
                  ? 'bg-gradient-to-br from-red-600 to-red-700 border-amber-500 text-amber-200'
                  : 'bg-indigo-100 border-indigo-200 text-indigo-700'
              }`}
            >
              {data?.user?.full_name ? data.user.full_name.charAt(0).toUpperCase() : 'H'}
              {isTet && (
                <MaiBlossomIcon className="h-4 w-4 absolute -top-1.5 -right-1.5 drop-shadow-xs" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-black text-slate-900">
                  {data?.user?.full_name || 'Góc Học Tập Của Bạn'}
                </h1>
                {data?.user?.student_code && (
                  <span
                    className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border ${
                      isTet
                        ? 'bg-amber-50 text-red-700 border-amber-300'
                        : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    }`}
                  >
                    {data.user.student_code}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 font-bold mt-0.5">
                {stats?.classNames && stats.classNames.length > 0
                  ? `Lớp đang học: ${stats.classNames.join(' • ')}`
                  : 'Lớp Học Thêm Thăng Tiến'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard/notifications"
              className="btn-3d btn-3d-white relative p-2.5"
              title="Thông báo & Dặn dò"
            >
              <Bell className={`h-5 w-5 ${isTet ? 'text-red-600' : 'text-indigo-600'}`} />
              {stats && stats.unreadNotifications > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[10px] font-black h-5 min-w-5 px-1 rounded-full flex items-center justify-center shadow">
                  {stats.unreadNotifications}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="btn-3d btn-3d-rose px-4 py-2 text-xs sm:text-sm"
            >
              <LogOut className="h-4 w-4" />
              <span>{loggingOut ? 'Đang thoát...' : 'Đăng xuất'}</span>
            </button>
          </div>
        </header>

        {/* Banner tiến độ gọn gàng — Biến hóa thành Banner Khai Bút Đầu Xuân khi bật Tết */}
        <section
          className={`relative overflow-hidden p-5 sm:p-6 rounded-3xl text-white shadow-md ${
            isTet
              ? 'tet-royal-banner'
              : 'bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500 border-b-4 border-indigo-800'
          }`}
        >
          {isTet && (
            <>
              <TetFireworkBurst
                palette="gold"
                className={`pointer-events-none absolute -top-3 right-[34%] w-24 h-24 opacity-45 hidden md:block ${
                  effectsEnabled ? 'tet-firework-twinkle' : ''
                }`}
              />
              <TetFireworkBurst
                palette="peach"
                className={`pointer-events-none absolute -bottom-5 -left-4 w-24 h-24 opacity-35 ${
                  effectsEnabled ? 'tet-firework-twinkle' : ''
                }`}
              />
              <div
                className={`pointer-events-none hidden lg:block absolute -top-2 right-[31%] opacity-90 ${
                  effectsEnabled ? 'tet-lantern-sway' : ''
                }`}
                aria-hidden="true"
              >
                <TetLantern className="w-11 h-18" label="Xuân" animated={effectsEnabled} />
              </div>
              <div
                className="pointer-events-none hidden xl:block absolute -top-1 right-[24%] opacity-85"
                aria-hidden="true"
              >
                <TetFirecrackerString className="w-10 h-26" label="Lộc" animated={effectsEnabled} />
              </div>
            </>
          )}

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-3.5">
              {isTet && (
                <div className="hidden sm:flex shrink-0">
                  <TetCuteLion
                    variant="gold"
                    animated={effectsEnabled}
                    flip
                    className="w-20 h-20"
                  />
                </div>
              )}
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-white/20 px-3 py-1 rounded-full">
                  {isTet ? (
                    <>
                      <MaiBlossomIcon className="h-3.5 w-3.5 shrink-0" />
                      <span className="text-amber-100">{greeting}</span>
                      <DaoBlossomIcon className="h-3.5 w-3.5 shrink-0" />
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                      <span>Học chắc từ đầu • Tiến bộ mỗi ngày</span>
                    </>
                  )}
                </div>
                <h2 className="text-xl sm:text-2xl font-black">
                  {isTet
                    ? 'Khai Bút Đầu Xuân — Chúc Bạn Học Thật Giỏi!'
                    : 'Chào mừng bạn quay lại học tập!'}
                </h2>
                <p
                  className={`text-xs sm:text-sm font-semibold ${
                    isTet ? 'text-amber-100/95' : 'text-indigo-100'
                  }`}
                >
                  {stats && stats.pendingAssignments > 0
                    ? `Bạn còn ${stats.pendingAssignments} bài tập chưa nộp — hoàn thành ngay để lên hạng nhé!`
                    : 'Tuyệt vời! Hãy kiểm tra bài tập mới và lời dặn của giáo viên.'}
                </p>
              </div>
            </div>

            {/* Thanh tiến độ bài tập ngay trên banner */}
            <div className="bg-white/15 backdrop-blur-xs rounded-2xl p-3.5 min-w-[230px] space-y-2 border border-white/25">
              <div className="flex justify-between items-center text-xs font-extrabold">
                <span>{isTet ? 'Tiến độ Khai Xuân' : 'Tiến độ bài tập'}</span>
                <span className="text-amber-200">{loading ? '...' : `${progressPercent}%`}</span>
              </div>
              <div className="h-3 bg-black/20 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isTet
                      ? 'bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400'
                      : 'bg-gradient-to-r from-amber-300 to-emerald-300'
                  }`}
                  style={{ width: `${loading ? 15 : progressPercent}%` }}
                />
              </div>
              <p className={`text-[11px] font-bold ${isTet ? 'text-amber-100' : 'text-indigo-100'}`}>
                {loading
                  ? 'Đang đồng bộ tiến độ...'
                  : `${stats?.submittedAssignments ?? 0} / ${stats?.totalAssignments ?? 0} bài đã nộp`}
              </p>
            </div>
          </div>
        </section>

        {/* Mini-game Bao Lì Xì Hái Lộc Đầu Xuân (0 gọi Database, chỉ hiện khi bật Tết) */}
        {isTet && <LuckyEnvelopeWidget studentName={data?.user?.full_name} />}

        {/* 4 thẻ thống kê nhanh (Skeleton mượt mà / ErrorRetry) */}
        {errorMsg ? (
          <ErrorRetry message={errorMsg} onRetry={loadOverview} compact />
        ) : loading ? (
          <StatCardSkeleton count={4} />
        ) : (
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="study-card border-indigo-200 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-500 uppercase">Đã hoàn thành</span>
                <div className="h-8 w-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-indigo-700 mt-1.5">
                {stats?.submittedAssignments ?? 0}
                <span className="text-sm text-slate-400 font-bold">/{stats?.totalAssignments ?? 0}</span>
              </p>
              <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                {stats?.needResubmitCount
                  ? `${stats.needResubmitCount} bài cần nộp lại`
                  : 'Bài tập được giao'}
              </p>
            </div>

            <div className="study-card border-amber-200 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-500 uppercase">Chưa nộp</span>
                <div className="h-8 w-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                  <Clock className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-amber-600 mt-1.5">
                {stats?.pendingAssignments ?? 0}
              </p>
              <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                {stats?.pendingAssignments ? 'Nhớ hoàn thành đúng hạn' : 'Không còn bài tồn đọng!'}
              </p>
            </div>

            <div className="study-card border-emerald-200 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-500 uppercase">Chuyên cần</span>
                <div className="h-8 w-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Calendar className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-emerald-600 mt-1.5">{attendancePercent}%</p>
              <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                Có mặt {stats?.presentCount ?? 0} • Trễ {stats?.lateCount ?? 0} • Vắng {stats?.absentCount ?? 0}
              </p>
            </div>

            <div className="study-card border-rose-200 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-500 uppercase">Thông báo mới</span>
                <div className="h-8 w-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                  <AlertCircle className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-rose-600 mt-1.5">
                {stats?.unreadNotifications ?? 0}
              </p>
              <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                {stats?.unreadNotifications ? 'Có dặn dò chưa đọc' : 'Đã đọc hết thông báo'}
              </p>
            </div>
          </section>
        )}

        {/* 4 mục chức năng chính gọn trong 1 khung nhìn */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/dashboard/assignments"
            className="study-card border-indigo-200 hover:border-indigo-400 p-5 flex flex-col justify-between gap-4 hover:-translate-y-1 transition group"
          >
            <div className="flex items-center justify-between">
              <div className="h-11 w-11 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                <BookOpen className="h-6 w-6" />
              </div>
              <span className="text-xs font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                Bài tập
              </span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center justify-between">
                <span>Bài tập được giao</span>
                <ChevronRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 transition" />
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Xem đề, chụp ảnh nén WebP siêu nhanh và tự lưu nháp.
              </p>
            </div>
          </Link>

          <Link
            href="/dashboard/leaderboard"
            className="study-card border-amber-200 hover:border-amber-400 p-5 flex flex-col justify-between gap-4 hover:-translate-y-1 transition group"
          >
            <div className="flex items-center justify-between">
              <div className="h-11 w-11 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                <Trophy className="h-6 w-6" />
              </div>
              <span className="text-xs font-extrabold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                Thi đua
              </span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center justify-between">
                <span>Bảng Xếp Hạng</span>
                <ChevronRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 transition" />
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Xem bảng vàng thi đua học tập của các bạn trong lớp.
              </p>
            </div>
          </Link>

          <Link
            href="/dashboard/attendance"
            className="study-card border-emerald-200 hover:border-emerald-400 p-5 flex flex-col justify-between gap-4 hover:-translate-y-1 transition group"
          >
            <div className="flex items-center justify-between">
              <div className="h-11 w-11 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                <Calendar className="h-6 w-6" />
              </div>
              <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                Chuyên cần
              </span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center justify-between">
                <span>Lịch sử Điểm danh</span>
                <ChevronRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 transition" />
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Theo dõi số buổi có mặt, đi trễ và vắng mặt cá nhân.
              </p>
            </div>
          </Link>

          <Link
            href="/dashboard/notifications"
            className="study-card border-rose-200 hover:border-rose-400 p-5 flex flex-col justify-between gap-4 hover:-translate-y-1 transition group"
          >
            <div className="flex items-center justify-between">
              <div className="h-11 w-11 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                <Bell className="h-6 w-6" />
              </div>
              <span className="text-xs font-extrabold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full">
                Hộp thư
              </span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center justify-between">
                <span>Thông báo &amp; Dặn dò</span>
                <ChevronRight className="h-4 w-4 text-slate-400 group-hover:translate-x-1 transition" />
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Đọc lời dặn dò và nhắc nhở học tập từ giáo viên.
              </p>
            </div>
          </Link>
        </section>
      </div>
    </div>
  )
}
