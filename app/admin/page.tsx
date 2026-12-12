'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Shield,
  Users,
  BookOpen,
  FileText,
  CheckSquare,
  Settings,
  Trophy,
  LogOut,
  Lock,
  Calendar,
  MessageSquare,
  Clock,
  ChevronRight,
} from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { StatCardSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'
import { useTheme } from '@/components/theme/ThemeProvider'
import { MaiBlossomIcon } from '@/components/tet/TetArtwork'

interface AdminOverviewData {
  user: {
    id: string
    student_code: string
    full_name: string
    role: 'admin' | 'assistant'
    isMainAdmin: boolean
  }
  stats: {
    totalStudents: number
    totalClasses: number
    totalAssignments: number
    pendingSubmissions: number
    todayAttendance: number
    todayDate: string
  }
}

export default function AdminDashboard() {
  const [data, setData] = useState<AdminOverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const router = useRouter()
  const { isTet } = useTheme()

  const loadOverview = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await apiFetch<AdminOverviewData>('/api/admin/overview')
      setData(res)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login')
        return
      }
      if (err instanceof ApiError && err.status === 403) {
        router.replace('/dashboard')
        return
      }
      setErrorMsg(err instanceof ApiError ? err.message : 'Không thể tải bảng điều khiển quản trị.')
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
      // Bỏ qua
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

  const adminUser = data?.user
  const stats = data?.stats
  const isMainAdmin = Boolean(adminUser?.isMainAdmin)

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header hiển thị tức thì */}
        <header className="study-card p-4 sm:p-5 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`relative h-12 w-12 border-b-4 rounded-2xl flex items-center justify-center shrink-0 ${
                isTet
                  ? 'bg-gradient-to-br from-red-600 to-red-700 border-amber-500 text-amber-200'
                  : 'bg-indigo-100 border-indigo-200 text-indigo-700'
              }`}
            >
              <Shield className="h-6 w-6" />
              {isTet && (
                <MaiBlossomIcon className="h-4 w-4 absolute -top-1.5 -right-1.5 drop-shadow-xs" />
              )}
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-black text-slate-900">
                {adminUser?.full_name || 'Trung tâm Quản trị'}
              </h1>
              <p
                className={`text-xs font-extrabold ${
                  isTet ? 'text-red-700' : 'text-indigo-600'
                }`}
              >
                {adminUser
                  ? isMainAdmin
                    ? 'QUYỀN HẠN: ADMIN CHÍNH (TOÀN QUYỀN)'
                    : adminUser.role === 'admin'
                    ? 'QUYỀN HẠN: GIÁO VIÊN / ADMIN PHỤ'
                    : 'QUYỀN HẠN: TRỢ GIẢNG (TA)'
                  : 'Đang xác thực quyền hạn...'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="btn-3d btn-3d-rose px-4 py-2 text-xs sm:text-sm"
          >
            <LogOut className="h-4 w-4" />
            <span>{loggingOut ? 'Đang thoát...' : 'Đăng xuất'}</span>
          </button>
        </header>

        {/* 4 thẻ thống kê nhanh (Skeleton mượt mà / ErrorRetry) */}
        {errorMsg ? (
          <ErrorRetry message={errorMsg} onRetry={loadOverview} compact />
        ) : loading ? (
          <StatCardSkeleton count={4} />
        ) : (
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="study-card border-sky-200 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-500 uppercase">Tổng học sinh</span>
                <div className="h-8 w-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-sky-700 mt-1.5">{stats?.totalStudents ?? 0}</p>
              <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                Đang theo học tại trung tâm
              </p>
            </div>

            <div className="study-card border-indigo-200 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-500 uppercase">Lớp &amp; Bài tập</span>
                <div className="h-8 w-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <BookOpen className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-indigo-700 mt-1.5">
                {stats?.totalClasses ?? 0}{' '}
                <span className="text-xs text-slate-400 font-extrabold">
                  lớp • {stats?.totalAssignments ?? 0} bài
                </span>
              </p>
              <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                Đang hoạt động trên hệ thống
              </p>
            </div>

            <Link
              href="/admin/submissions"
              className="study-card border-amber-200 hover:border-amber-400 p-4 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-500 uppercase">Bài chờ chấm</span>
                <div className="h-8 w-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                  <Clock className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-amber-600 mt-1.5">
                {stats?.pendingSubmissions ?? 0}
              </p>
              <p className="text-[11px] font-bold text-amber-700 mt-0.5">
                {stats?.pendingSubmissions ? 'Bấm để chấm bài ngay →' : 'Đã chấm hết bài nộp!'}
              </p>
            </Link>

            <Link
              href="/admin/attendance"
              className="study-card border-emerald-200 hover:border-emerald-400 p-4 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-500 uppercase">
                  Điểm danh hôm nay
                </span>
                <div className="h-8 w-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <CheckSquare className="h-4 w-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-emerald-700 mt-1.5">
                {stats?.todayAttendance ?? 0}
              </p>
              <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                Lượt ghi nhận ({stats?.todayDate})
              </p>
            </Link>
          </section>
        )}

        {/* Lưới chức năng quản trị gọn gàng */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* 1. Quản lý Lớp học & TKB */}
          <div
            onClick={() => {
              if (!isMainAdmin) {
                alert('Tính năng Quản lý Lớp học & TKB chỉ dành riêng cho Admin chính!')
                return
              }
              router.push('/admin/classes')
            }}
            className={`study-card p-5 transition cursor-pointer space-y-3 group ${
              !isMainAdmin && !loading
                ? 'opacity-65 bg-slate-50 border-slate-200'
                : 'border-indigo-200 hover:border-indigo-400 hover:-translate-y-0.5'
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`h-11 w-11 rounded-2xl flex items-center justify-center transition ${
                  !isMainAdmin && !loading
                    ? 'bg-slate-200 text-slate-500'
                    : 'bg-indigo-100 text-indigo-600 group-hover:scale-110'
                }`}
              >
                {!isMainAdmin && !loading ? <Lock className="h-5 w-5" /> : <Calendar className="h-5 w-5" />}
              </div>
              <span
                className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                  !isMainAdmin && !loading
                    ? 'bg-slate-200 text-slate-600'
                    : 'text-indigo-700 bg-indigo-50'
                }`}
              >
                {!isMainAdmin && !loading ? 'Admin chính' : 'Lớp học'}
              </span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center justify-between">
                <span>Quản lý Lớp học &amp; TKB</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Tạo lớp theo khối/môn, cấu hình lịch học và thêm học sinh vào lớp.
              </p>
            </div>
          </div>

          {/* 2. Thời Khóa Biểu Tuần */}
          <Link
            href="/admin/schedule"
            className="study-card border-teal-200 hover:border-teal-400 p-5 hover:-translate-y-0.5 transition space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <div className="h-11 w-11 bg-teal-100 text-teal-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                <Calendar className="h-5 w-5" />
              </div>
              <span className="text-xs font-extrabold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full">
                Lịch tuần
              </span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center justify-between">
                <span>Thời Khóa Biểu Tuần</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Xem tổng hợp lịch học và giờ bắt đầu chính xác của tất cả các lớp.
              </p>
            </div>
          </Link>

          {/* 3. Quản lý Tài khoản */}
          <div
            onClick={() => {
              if (!isMainAdmin) {
                alert('Tính năng Quản lý Tài khoản chỉ dành riêng cho Admin chính!')
                return
              }
              router.push('/admin/students')
            }}
            className={`study-card p-5 transition cursor-pointer space-y-3 group ${
              !isMainAdmin && !loading
                ? 'opacity-65 bg-slate-50 border-slate-200'
                : 'border-sky-200 hover:border-sky-400 hover:-translate-y-0.5'
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`h-11 w-11 rounded-2xl flex items-center justify-center transition ${
                  !isMainAdmin && !loading
                    ? 'bg-slate-200 text-slate-500'
                    : 'bg-sky-100 text-sky-600 group-hover:scale-110'
                }`}
              >
                {!isMainAdmin && !loading ? <Lock className="h-5 w-5" /> : <Users className="h-5 w-5" />}
              </div>
              <span
                className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                  !isMainAdmin && !loading
                    ? 'bg-slate-200 text-slate-600'
                    : 'text-sky-700 bg-sky-50'
                }`}
              >
                {!isMainAdmin && !loading ? 'Admin chính' : 'Tài khoản'}
              </span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center justify-between">
                <span>Quản lý Tài khoản</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Thêm, xóa tài khoản Học sinh, Trợ giảng &amp; đặt lại mật khẩu băm an toàn.
              </p>
            </div>
          </div>

          {/* 4. Giao bài tập */}
          <Link
            href="/admin/assignments"
            className="study-card border-purple-200 hover:border-purple-400 p-5 hover:-translate-y-0.5 transition space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <div className="h-11 w-11 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                <BookOpen className="h-5 w-5" />
              </div>
              <span className="text-xs font-extrabold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full">
                Bài tập
              </span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center justify-between">
                <span>Giao bài tập &amp; Tệp đề</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Giao bài mới, gắn link trắc nghiệm &amp; nén ảnh đề sang WebP tự động.
              </p>
            </div>
          </Link>

          {/* 5. Quản lý Bài nộp */}
          <Link
            href="/admin/submissions"
            className="study-card border-emerald-200 hover:border-emerald-400 p-5 hover:-translate-y-0.5 transition space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <div className="h-11 w-11 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                <FileText className="h-5 w-5" />
              </div>
              <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                Chấm bài
              </span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center justify-between">
                <span>Quản lý &amp; Chấm Bài nộp</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Xem xoay ảnh bài làm, đối chiếu đề gốc &amp; chấm đánh giá 1 chạm.
              </p>
            </div>
          </Link>

          {/* 6. Điểm danh */}
          <Link
            href="/admin/attendance"
            className="study-card border-amber-200 hover:border-amber-400 p-5 hover:-translate-y-0.5 transition space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <div className="h-11 w-11 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                <CheckSquare className="h-5 w-5" />
              </div>
              <span className="text-xs font-extrabold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full">
                Điểm danh
              </span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center justify-between">
                <span>Điểm danh Lớp học</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Điểm danh 1 chạm siêu nhanh, tự tính phút trễ &amp; gửi thông báo.
              </p>
            </div>
          </Link>

          {/* 7. Gửi Dặn dò */}
          <Link
            href="/admin/notifications"
            className="study-card border-sky-200 hover:border-sky-400 p-5 hover:-translate-y-0.5 transition space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <div className="h-11 w-11 bg-sky-100 text-sky-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                <MessageSquare className="h-5 w-5" />
              </div>
              <span className="text-xs font-extrabold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full">
                Dặn dò
              </span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center justify-between">
                <span>Gửi Dặn dò Học sinh</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Gửi tin nhắn, nhắc nhở bài tập đến từng học sinh hoặc cả lớp.
              </p>
            </div>
          </Link>

          {/* 8. Bảng xếp hạng */}
          <Link
            href="/dashboard/leaderboard"
            className="study-card border-orange-200 hover:border-orange-400 p-5 hover:-translate-y-0.5 transition space-y-3 group"
          >
            <div className="flex items-center justify-between">
              <div className="h-11 w-11 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition">
                <Trophy className="h-5 w-5" />
              </div>
              <span className="text-xs font-extrabold text-orange-700 bg-orange-50 px-2.5 py-1 rounded-full">
                Thi đua
              </span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center justify-between">
                <span>Xem Bảng Xếp Hạng</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Xem danh sách top học sinh tích cực hoàn thành bài tập toàn lớp.
              </p>
            </div>
          </Link>

          {/* 9. Cấu hình hệ thống */}
          <div
            onClick={() => {
              if (!isMainAdmin) {
                alert('Tính năng Cấu hình & Năm học mới chỉ dành riêng cho Admin chính!')
                return
              }
              router.push('/admin/settings')
            }}
            className={`study-card p-5 transition cursor-pointer space-y-3 group ${
              !isMainAdmin && !loading
                ? 'opacity-65 bg-slate-50 border-slate-200'
                : 'border-rose-200 hover:border-rose-400 hover:-translate-y-0.5'
            }`}
          >
            <div className="flex items-center justify-between">
              <div
                className={`h-11 w-11 rounded-2xl flex items-center justify-center transition ${
                  !isMainAdmin && !loading
                    ? 'bg-slate-200 text-slate-500'
                    : 'bg-rose-100 text-rose-600 group-hover:scale-110'
                }`}
              >
                {!isMainAdmin && !loading ? <Lock className="h-5 w-5" /> : <Settings className="h-5 w-5" />}
              </div>
              <span
                className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                  !isMainAdmin && !loading
                    ? 'bg-slate-200 text-slate-600'
                    : 'text-rose-700 bg-rose-50'
                }`}
              >
                {!isMainAdmin && !loading ? 'Admin chính' : 'Cài đặt'}
              </span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center justify-between">
                <span>Cấu hình &amp; Năm học mới</span>
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </h3>
              <p className="text-xs text-slate-500 font-semibold mt-1">
                Bật/tắt giao diện Tết, công khai bảng xếp hạng và làm sạch dữ liệu năm học mới.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
