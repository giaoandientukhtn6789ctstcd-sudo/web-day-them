'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LogIn, GraduationCap, Shield, ArrowLeft, Eye, EyeOff, Lock, User } from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { useTheme } from '@/components/theme/ThemeProvider'
import {
  DaoBlossomIcon,
  DaoBranchSvg,
  MaiBlossomIcon,
  MaiBranchSvg,
  TetFairyLights,
  TetFirecrackerString,
  TetLantern,
} from '@/components/tet/TetArtwork'
import { TetFireworkShow } from '@/components/tet/TetFireworkShow'
import { TetCuteLion } from '@/components/tet/TetCuteLion'

interface LoginResponse {
  user: {
    id: string
    student_code: string
    full_name: string
    role: 'student' | 'assistant' | 'admin'
    isMainAdmin: boolean
  }
  redirectTo: string
}

export default function LoginPage() {
  const [loginMode, setLoginMode] = useState<'student' | 'staff'>('student')
  const [studentCode, setStudentCode] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [studentFieldUnlocked, setStudentFieldUnlocked] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const router = useRouter()
  const { isTet, effectsEnabled } = useTheme()

  const handleModeSwitch = (mode: 'student' | 'staff') => {
    setLoginMode(mode)
    setStudentCode('')
    setPassword('')
    setErrorMsg('')
    setStudentFieldUnlocked(false)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!studentCode.trim() || !password) {
      setErrorMsg('Vui lòng nhập đầy đủ mã định danh và mật khẩu!')
      return
    }

    setLoading(true)
    setErrorMsg('')

    try {
      const res = await apiFetch<LoginResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          studentCode: studentCode.trim(),
          password,
        }),
      })

      // Dọn dữ liệu cũ (nếu từng lưu bản cũ có chứa password trong localStorage)
      try {
        localStorage.removeItem('currentUser')
      } catch {
        // Bỏ qua
      }

      router.replace(res.redirectTo || '/dashboard')
      router.refresh()
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Đăng nhập thất bại. Vui lòng thử lại!')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Đèn lồng phát sáng, dây pháo nổ & pháo hoa khi bật Tết */}
      {isTet && (
        <>
          <div className="pointer-events-none fixed top-0 left-0 right-0 z-10">
            <TetFairyLights animated={effectsEnabled} />
          </div>
          <TetFireworkShow enabled={effectsEnabled} compact />
          <div
            className={`pointer-events-none hidden sm:block fixed top-1 left-4 z-10 ${
              effectsEnabled ? 'tet-lantern-sway' : ''
            }`}
            aria-hidden="true"
          >
            <TetLantern className="w-15 h-24" label="Xuân" animated={effectsEnabled} />
          </div>
          <div
            className={`pointer-events-none hidden sm:block fixed top-1 right-4 z-10 ${
              effectsEnabled ? 'tet-lantern-sway-alt' : ''
            }`}
            aria-hidden="true"
          >
            <TetLantern className="w-15 h-24" label="Lộc" animated={effectsEnabled} />
          </div>
          <div
            className="pointer-events-none hidden md:block fixed top-28 left-5 z-10"
            aria-hidden="true"
          >
            <TetFirecrackerString className="w-12 h-34" label="Tết" animated={effectsEnabled} />
          </div>
          <div
            className="pointer-events-none hidden md:block fixed top-28 right-5 z-10"
            aria-hidden="true"
          >
            <TetFirecrackerString className="w-12 h-34" label="Phúc" animated={effectsEnabled} />
          </div>
        </>
      )}

      <div className="max-w-md w-full space-y-4 relative z-10">
        <div className="flex justify-between items-center">
          <Link href="/" className="btn-3d btn-3d-white px-3.5 py-2 text-xs">
            <ArrowLeft className="h-4 w-4" />
            <span>Trang chủ</span>
          </Link>
          <span
            className={`text-xs font-extrabold px-3 py-1 rounded-full inline-flex items-center gap-1.5 ${
              isTet
                ? 'text-red-700 bg-amber-100 border border-amber-300'
                : 'text-rose-600 bg-rose-50 border border-rose-200'
            }`}
          >
            {isTet && <MaiBlossomIcon className="h-3.5 w-3.5" />}
            <span>THĂNG TIẾN EDU</span>
            {isTet && <DaoBlossomIcon className="h-3.5 w-3.5" />}
          </span>
        </div>

        <div
          className={`${
            isTet ? 'tet-royal-card' : 'study-card border-indigo-200'
          } p-6 sm:p-7 space-y-5 relative overflow-hidden`}
        >
          {isTet && (
            <>
              <MaiBranchSvg className="pointer-events-none absolute -top-2 -left-4 w-24 h-18 opacity-85" />
              <DaoBranchSvg className="pointer-events-none absolute -top-2 -right-4 w-24 h-18 opacity-85" />
            </>
          )}

          {/* Tiêu đề */}
          <div className="text-center space-y-1.5 relative z-10">
            {isTet ? (
              <div className="flex justify-center -mb-1">
                <TetCuteLion
                  variant={loginMode === 'student' ? 'red' : 'gold'}
                  animated={effectsEnabled}
                  className="w-20 h-20"
                />
              </div>
            ) : (
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border-b-4 bg-indigo-100 text-indigo-600 border-indigo-200">
                {loginMode === 'student' ? (
                  <GraduationCap className="h-8 w-8" />
                ) : (
                  <Shield className="h-8 w-8" />
                )}
              </div>
            )}
            {isTet && (
              <p className="font-tet-script text-lg text-red-600 font-bold leading-none pt-0.5">
                Chúc Mừng Năm Mới
              </p>
            )}
            <h1 className="text-2xl font-black text-slate-900">
              {isTet ? 'Khai Xuân Vào Học!' : 'Chào mừng bạn trở lại!'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-semibold">
              {loginMode === 'student'
                ? 'Đăng nhập bằng Mã học sinh để làm bài & xem điểm danh'
                : 'Khu vực dành cho Giáo viên, Trợ giảng và Quản trị viên'}
            </p>
          </div>

          {/* Chuyển đổi vai trò rõ ràng + chống trình duyệt autofill nhầm Admin vào form học sinh */}
          <div
            className={`grid grid-cols-2 gap-2 p-1.5 rounded-2xl relative z-10 ${
              isTet ? 'bg-amber-100/70 border border-amber-200' : 'bg-slate-100'
            }`}
          >
            <button
              type="button"
              onClick={() => handleModeSwitch('student')}
              className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                loginMode === 'student'
                  ? isTet
                    ? 'bg-white text-red-700 shadow-sm border border-amber-200'
                    : 'bg-white text-indigo-700 shadow-sm border border-indigo-100'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              <span>Học sinh</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('staff')}
              className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                loginMode === 'staff'
                  ? 'bg-white text-rose-600 shadow-sm border border-rose-100'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Shield className="h-4 w-4" />
              <span>Giáo viên / Admin</span>
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border-2 border-rose-200 text-rose-700 rounded-2xl text-xs sm:text-sm font-bold text-center relative z-10">
              {errorMsg}
            </div>
          )}

          {/* Form chống autofill nhầm giữa tài khoản Admin và Học sinh */}
          <form onSubmit={handleLogin} autoComplete="off" className="space-y-4 relative z-10">
            {/* Trường mồi ẩn giúp chặn trình duyệt tự điền thông tin Admin vào ô học sinh */}
            {loginMode === 'student' && (
              <div className="sr-only" aria-hidden="true">
                <input type="text" name="fake_username" tabIndex={-1} autoComplete="username" />
                <input
                  type="password"
                  name="fake_password"
                  tabIndex={-1}
                  autoComplete="current-password"
                />
              </div>
            )}

            <div>
              <label
                htmlFor={`code-${loginMode}`}
                className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1.5"
              >
                {loginMode === 'student' ? 'Mã học sinh' : 'Mã Giáo viên / Admin / Trợ giảng'}
              </label>
              <div className="relative">
                <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id={`code-${loginMode}`}
                  name={loginMode === 'student' ? 'tt_student_lookup_id' : 'tt_staff_login_id'}
                  type="text"
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value)}
                  readOnly={loginMode === 'student' && !studentFieldUnlocked}
                  onFocus={() => {
                    if (loginMode === 'student') setStudentFieldUnlocked(true)
                  }}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder={
                    loginMode === 'student'
                      ? 'Nhập mã học sinh (VD: HS001)...'
                      : 'Nhập mã quản trị (VD: ADMIN hoặc TA01)...'
                  }
                  required
                  className={`w-full pl-10 pr-4 py-3 border-2 rounded-2xl focus:outline-none text-slate-800 text-sm font-bold transition ${
                    isTet
                      ? 'border-amber-200 focus:border-red-500 bg-white/90 focus:bg-white'
                      : 'border-slate-200 focus:border-indigo-500 bg-slate-50/50 focus:bg-white'
                  }`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={`pass-${loginMode}`}
                className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1.5"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id={`pass-${loginMode}`}
                  name={loginMode === 'student' ? 'tt_student_pin_code' : 'tt_staff_secret_key'}
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  readOnly={loginMode === 'student' && !studentFieldUnlocked}
                  onFocus={() => {
                    if (loginMode === 'student') setStudentFieldUnlocked(true)
                  }}
                  autoComplete={loginMode === 'student' ? 'new-password' : 'off'}
                  placeholder="Nhập mật khẩu của bạn..."
                  required
                  className={`w-full pl-10 pr-11 py-3 border-2 rounded-2xl focus:outline-none text-slate-800 text-sm font-bold transition ${
                    isTet
                      ? 'border-amber-200 focus:border-red-500 bg-white/90 focus:bg-white'
                      : 'border-slate-200 focus:border-indigo-500 bg-slate-50/50 focus:bg-white'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`btn-3d w-full py-3.5 text-sm sm:text-base relative overflow-hidden ${
                isTet
                  ? loginMode === 'student'
                    ? 'btn-3d-primary shine-overlay'
                    : 'btn-3d-tet-gold shine-overlay'
                  : loginMode === 'student'
                  ? 'btn-3d-primary'
                  : 'btn-3d-rose'
              }`}
            >
              <LogIn className="h-5 w-5" />
              <span>{loading ? 'Đang xác thực an toàn...' : 'Đăng nhập ngay'}</span>
            </button>
          </form>

          <p className="text-center text-[11px] text-slate-400 font-bold pt-2 border-t border-amber-100 relative z-10">
            Xác thực bảo mật trên máy chủ • Quên mật khẩu hãy nhắn Giáo viên đặt lại
          </p>
        </div>
      </div>
    </div>
  )
}
