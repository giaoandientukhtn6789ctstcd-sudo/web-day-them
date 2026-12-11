'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Settings, ShieldAlert, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { ErrorRetry } from '@/components/ui/ErrorRetry'

export default function AdminSettingsPage() {
  const [leaderboardPublic, setLeaderboardPublic] = useState(true)
  const [adminPasswordInput, setAdminPasswordInput] = useState('')
  const [loadingInit, setLoadingInit] = useState(true)
  const [savingToggle, setSavingToggle] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const router = useRouter()

  const loadSettings = useCallback(async () => {
    setLoadingInit(true)
    setErrorMsg('')
    try {
      const res = await apiFetch<{ leaderboardPublic: boolean }>('/api/admin/settings')
      setLeaderboardPublic(Boolean(res.leaderboardPublic))
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login')
        return
      }
      if (err instanceof ApiError && err.status === 403) {
        router.replace('/admin')
        return
      }
      setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải cấu hình hệ thống.')
    } finally {
      setLoadingInit(false)
    }
  }, [router])

  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  const toggleLeaderboard = async () => {
    const nextVal = !leaderboardPublic
    setLeaderboardPublic(nextVal)
    setSavingToggle(true)
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify({ leaderboardPublic: nextVal }),
      })
    } catch (err) {
      setLeaderboardPublic(!nextVal)
      alert(err instanceof ApiError ? err.message : 'Lỗi cập nhật cài đặt.')
    } finally {
      setSavingToggle(false)
    }
  }

  const handleResetNewYear = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!adminPasswordInput.trim()) {
      alert('Vui lòng nhập mật khẩu Admin chính để xác nhận!')
      return
    }
    if (
      !confirm(
        'HÀNH ĐỘNG NGUY HIỂM: Toàn bộ bài nộp và điểm danh cũ sẽ bị xóa sạch để chuẩn bị năm học mới. Bạn có chắc chắn không?'
      )
    ) {
      return
    }

    setResetting(true)
    try {
      await apiFetch('/api/admin/settings', {
        method: 'POST',
        body: JSON.stringify({ adminPassword: adminPasswordInput }),
      })
      alert('Đã làm sạch dữ liệu thành công cho năm học mới!')
      setAdminPasswordInput('')
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Lỗi làm sạch dữ liệu.')
    } finally {
      setResetting(false)
    }
  }

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/admin" className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm">
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại Quản trị</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">Cấu hình Hệ thống</h1>
        </div>

        {errorMsg ? (
          <ErrorRetry message={errorMsg} onRetry={loadSettings} />
        ) : (
          <>
            {/* Cài đặt Bảng xếp hạng */}
            <div className="study-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 text-slate-900 font-black text-lg">
                <Settings className="h-5 w-5 text-indigo-600" />
                <span>Cài đặt hiển thị Bảng xếp hạng</span>
              </div>
              <div className="flex items-center justify-between gap-4 pt-3 border-t border-slate-100">
                <div>
                  <p className="text-sm font-black text-slate-900">
                    Công khai Bảng xếp hạng cho học sinh
                  </p>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">
                    Cho phép học sinh xem thành tích thi đua toàn lớp (phục vụ qua Vercel CDN Cache).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleLeaderboard}
                  disabled={loadingInit || savingToggle}
                  className="cursor-pointer disabled:opacity-50"
                  aria-label="Bật tắt bảng xếp hạng"
                >
                  {leaderboardPublic ? (
                    <ToggleRight className="h-11 w-11 text-indigo-600" />
                  ) : (
                    <ToggleLeft className="h-11 w-11 text-slate-400" />
                  )}
                </button>
              </div>
            </div>

            {/* Xóa dữ liệu năm học mới (Xác thực mật khẩu ADMIN chính trên server) */}
            <form
              onSubmit={handleResetNewYear}
              autoComplete="off"
              className="study-card border-rose-200 p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-rose-600 font-black text-lg">
                <ShieldAlert className="h-5 w-5" />
                <span>Làm sạch dữ liệu chuyển năm học mới</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 font-semibold">
                Thao tác này sẽ xóa toàn bộ lịch sử nộp bài của học sinh và dữ liệu điểm danh cũ.
                Tài khoản học sinh, lớp học và bài tập được giữ nguyên. Mật khẩu Admin chính được
                xác thực trực tiếp trên máy chủ.
              </p>

              <div className="space-y-3 pt-1">
                <input
                  type="password"
                  name="confirm_reset_year_admin_pass"
                  autoComplete="new-password"
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  placeholder="Nhập mật khẩu Admin chính để xác nhận..."
                  className="w-full px-4 py-2.5 border-2 border-rose-200 rounded-xl focus:border-rose-500 outline-none text-sm font-bold text-slate-800"
                />
                <button
                  type="submit"
                  disabled={resetting}
                  className="btn-3d btn-3d-rose w-full py-3 text-sm"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>
                    {resetting
                      ? 'Đang xử lý...'
                      : 'Xóa sạch dữ liệu cũ & Bắt đầu năm học mới'}
                  </span>
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
