'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Settings,
  ShieldAlert,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  Check,
  Save,
} from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { ErrorRetry } from '@/components/ui/ErrorRetry'
import { useTheme } from '@/components/theme/ThemeProvider'
import { DEFAULT_TET_GREETING, ThemeMode } from '@/utils/themeConfig'
import { DaoBlossomIcon, MaiBlossomIcon } from '@/components/tet/TetArtwork'

const GREETING_PRESETS = [
  'Chúc Mừng Năm Mới • Khai Xuân Rạng Rỡ',
  'Chúc Mừng Xuân Bính Ngọ 2026 • Học Tập Thăng Tiến',
  'Chúc Mừng Xuân Đinh Mùi 2027 • Vạn Sự Hanh Thông',
]

export default function AdminSettingsPage() {
  const [leaderboardPublic, setLeaderboardPublic] = useState(true)
  const [uiTheme, setUiTheme] = useState<ThemeMode>('tet')
  const [tetGreeting, setTetGreeting] = useState(DEFAULT_TET_GREETING)
  const [adminPasswordInput, setAdminPasswordInput] = useState('')
  const [loadingInit, setLoadingInit] = useState(true)
  const [savingToggle, setSavingToggle] = useState(false)
  const [savingTheme, setSavingTheme] = useState(false)
  const [savedNotice, setSavedNotice] = useState('')
  const [resetting, setResetting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const router = useRouter()
  const { applyThemeLocally } = useTheme()

  const loadSettings = useCallback(async () => {
    setLoadingInit(true)
    setErrorMsg('')
    try {
      const res = await apiFetch<{
        leaderboardPublic: boolean
        uiTheme: ThemeMode
        tetGreeting: string
      }>('/api/admin/settings')
      setLeaderboardPublic(Boolean(res.leaderboardPublic))
      const mode: ThemeMode = res.uiTheme === 'default' ? 'default' : 'tet'
      const greetingVal = res.tetGreeting || DEFAULT_TET_GREETING
      setUiTheme(mode)
      setTetGreeting(greetingVal)
      applyThemeLocally({ theme: mode, greeting: greetingVal })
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
  }, [applyThemeLocally, router])

  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  const showSavedFlash = (msg: string) => {
    setSavedNotice(msg)
    window.setTimeout(() => setSavedNotice(''), 2600)
  }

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

  const toggleTetTheme = async () => {
    const nextMode: ThemeMode = uiTheme === 'tet' ? 'default' : 'tet'
    const prevMode = uiTheme
    setUiTheme(nextMode)
    applyThemeLocally({ theme: nextMode })
    setSavingTheme(true)
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify({ uiTheme: nextMode }),
      })
      showSavedFlash(
        nextMode === 'tet'
          ? 'Đã bật Giao diện Tết Âm Lịch trên toàn hệ thống!'
          : 'Đã chuyển về Giao diện Học tập Mặc định!'
      )
    } catch (err) {
      setUiTheme(prevMode)
      applyThemeLocally({ theme: prevMode })
      alert(err instanceof ApiError ? err.message : 'Lỗi cập nhật giao diện.')
    } finally {
      setSavingTheme(false)
    }
  }

  const handleSaveGreeting = async (e: React.FormEvent) => {
    e.preventDefault()
    const clean = tetGreeting.trim() || DEFAULT_TET_GREETING
    setSavingTheme(true)
    try {
      await apiFetch('/api/admin/settings', {
        method: 'PATCH',
        body: JSON.stringify({ tetGreeting: clean }),
      })
      setTetGreeting(clean)
      applyThemeLocally({ greeting: clean })
      showSavedFlash('Đã lưu dòng chúc mừng năm mới!')
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Lỗi lưu lời chúc Tết.')
    } finally {
      setSavingTheme(false)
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

        {savedNotice && (
          <div className="p-3 bg-emerald-50 border-2 border-emerald-200 text-emerald-800 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2">
            <Check className="h-4 w-4 text-emerald-600" />
            <span>{savedNotice}</span>
          </div>
        )}

        {errorMsg ? (
          <ErrorRetry message={errorMsg} onRetry={loadSettings} />
        ) : (
          <>
            {/* Cài đặt Chủ đề Giao diện Tết Âm Lịch (1 chạm bật/tắt, phục vụ qua Vercel CDN Cache) */}
            <div
              className={`${
                uiTheme === 'tet' ? 'tet-royal-card' : 'study-card border-amber-200'
              } p-5 sm:p-6 space-y-4`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-red-700 font-black text-lg">
                  <MaiBlossomIcon className="h-5 w-5" />
                  <span>Giao diện Lễ hội Tết Âm Lịch</span>
                  <DaoBlossomIcon className="h-5 w-5" />
                </div>
                <span
                  className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                    uiTheme === 'tet'
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                >
                  {uiTheme === 'tet' ? 'Đang bật: Tết Âm Lịch' : 'Đang bật: Học tập Mặc định'}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 pt-3 border-t border-amber-100">
                <div>
                  <p className="text-sm font-black text-slate-900">
                    Kích hoạt Giao diện Tết Mai Đào &amp; Bao Lì Xì Hái Lộc
                  </p>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">
                    Bật để hiển thị đèn lồng, hoa mai/đào rơi, câu đối &amp; Bao Lì Xì cho học sinh.
                    Hết Tết chỉ cần gạt tắt để về giao diện pastel quen thuộc (đồng bộ qua Vercel CDN Cache).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={toggleTetTheme}
                  disabled={loadingInit || savingTheme}
                  className="cursor-pointer disabled:opacity-50 shrink-0"
                  aria-label="Bật tắt giao diện Tết"
                >
                  {uiTheme === 'tet' ? (
                    <ToggleRight className="h-11 w-11 text-red-600" />
                  ) : (
                    <ToggleLeft className="h-11 w-11 text-slate-400" />
                  )}
                </button>
              </div>

              {/* Tùy chỉnh dòng chữ chúc Tết linh hoạt cho nhiều năm */}
              <form
                onSubmit={handleSaveGreeting}
                className="pt-3 border-t border-amber-100 space-y-2.5"
              >
                <label
                  htmlFor="tet-greeting-input"
                  className="block text-xs font-extrabold text-slate-700"
                >
                  Dòng chữ chúc mừng năm mới hiển thị trên Trang chủ &amp; Góc Học Tập
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id="tet-greeting-input"
                    type="text"
                    maxLength={120}
                    value={tetGreeting}
                    onChange={(e) => setTetGreeting(e.target.value)}
                    placeholder={DEFAULT_TET_GREETING}
                    className="flex-1 px-4 py-2.5 border-2 border-amber-200 rounded-xl focus:border-red-500 outline-none text-sm font-bold text-slate-800 bg-white"
                  />
                  <button
                    type="submit"
                    disabled={loadingInit || savingTheme}
                    className="btn-3d btn-3d-primary px-4 py-2.5 text-xs sm:text-sm shrink-0"
                  >
                    <Save className="h-4 w-4" />
                    <span>{savingTheme ? 'Đang lưu...' : 'Lưu lời chúc'}</span>
                  </button>
                </div>

                {/* Gợi ý nhanh */}
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[11px] font-extrabold text-slate-400 inline-flex items-center gap-1">
                    <Sparkles className="h-3 w-3 text-amber-500" />
                    <span>Gợi ý nhanh:</span>
                  </span>
                  {GREETING_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTetGreeting(preset)}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 text-red-800 border border-amber-200 transition cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </form>
            </div>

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
