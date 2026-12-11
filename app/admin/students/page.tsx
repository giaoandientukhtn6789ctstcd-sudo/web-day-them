'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  UserPlus,
  Users,
  Trash2,
  KeyRound,
  ShieldAlert,
  Search,
  Copy,
  Check,
} from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { ListCardSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'

interface UserRow {
  id: string
  full_name: string
  student_code: string
  role: 'student' | 'assistant' | 'admin'
  permissions?: {
    canDeleteAssignment?: boolean
    canManageStudents?: boolean
  } | null
  created_at?: string
}

export default function AdminStudentsPage() {
  const [users, setUsers] = useState<UserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'assistant' | 'admin'>('all')

  // Modal tạo tài khoản
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [fullName, setFullName] = useState('')
  const [studentCode, setStudentCode] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'student' | 'assistant' | 'admin'>('student')
  const [permissions, setPermissions] = useState({
    canDeleteAssignment: true,
    canManageStudents: true,
  })
  const [submitting, setSubmitting] = useState(false)

  // Hộp hiển thị thông tin tài khoản vừa tạo 1 lần duy nhất
  const [createdBanner, setCreatedBanner] = useState<{
    fullName: string
    studentCode: string
    password: string
  } | null>(null)
  const [copied, setCopied] = useState(false)

  // Modal đặt lại mật khẩu an toàn (thay cho "Xem mật khẩu" vì DB đã băm scrypt)
  const [resetTarget, setResetTarget] = useState<UserRow | null>(null)
  const [newPasswordInput, setNewPasswordInput] = useState('')
  const [resetting, setResetting] = useState(false)

  const router = useRouter()

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await apiFetch<{ users: UserRow[] }>('/api/admin/users')
      setUsers(res.users || [])
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login')
        return
      }
      setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải danh sách tài khoản.')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim() || !studentCode.trim() || !password.trim()) {
      alert('Vui lòng điền đầy đủ thông tin tài khoản!')
      return
    }

    setSubmitting(true)
    try {
      await apiFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify({
          full_name: fullName.trim(),
          student_code: studentCode.trim(),
          password: password.trim(),
          role,
          permissions: role === 'assistant' ? permissions : null,
        }),
      })

      setCreatedBanner({
        fullName: fullName.trim(),
        studentCode: studentCode.trim(),
        password: password.trim(),
      })
      setCopied(false)
      setFullName('')
      setStudentCode('')
      setPassword('')
      setRole('student')
      setIsModalOpen(false)
      await fetchUsers()
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Lỗi tạo tài khoản.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!resetTarget || !newPasswordInput.trim()) return

    setResetting(true)
    try {
      await apiFetch('/api/admin/users', {
        method: 'PATCH',
        body: JSON.stringify({
          id: resetTarget.id,
          newPassword: newPasswordInput.trim(),
        }),
      })
      alert(`Đã đặt lại mật khẩu mới (đã mã hóa scrypt) cho ${resetTarget.full_name}!`)
      setResetTarget(null)
      setNewPasswordInput('')
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Lỗi đặt lại mật khẩu.')
    } finally {
      setResetting(false)
    }
  }

  const handleDelete = async (id: string, code: string) => {
    if (code.toUpperCase() === 'ADMIN' || code.toUpperCase() === 'ADMIN01') {
      alert('Không thể xóa tài khoản Quản trị tối cao này!')
      return
    }
    if (!confirm('Bạn có chắc chắn muốn xóa tài khoản này không?')) return

    const prev = users
    setUsers((list) => list.filter((u) => u.id !== id))
    try {
      await apiFetch(`/api/admin/users?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
    } catch (err) {
      setUsers(prev)
      alert(err instanceof ApiError ? err.message : 'Lỗi xóa tài khoản.')
    }
  }

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false
      if (!q) return true
      return (
        u.full_name.toLowerCase().includes(q) || u.student_code.toLowerCase().includes(q)
      )
    })
  }, [users, search, roleFilter])

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/admin" className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm">
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại Quản trị</span>
          </Link>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="btn-3d btn-3d-primary px-4 py-2.5 text-xs sm:text-sm"
          >
            <UserPlus className="h-5 w-5" />
            <span>Thêm tài khoản mới</span>
          </button>
        </div>

        {/* Hộp thông báo 1 lần sau khi tạo tài khoản (để giáo viên copy gửi phụ huynh/học sinh) */}
        {createdBanner && (
          <div className="study-card border-emerald-300 bg-emerald-50/80 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs sm:text-sm text-emerald-900 font-bold space-y-0.5">
              <p className="font-black">
                Đã tạo thành công tài khoản cho {createdBanner.fullName} (mật khẩu đã băm scrypt trong DB):
              </p>
              <p>
                Mã đăng nhập: <span className="font-black">{createdBanner.studentCode}</span> • Mật
                khẩu: <span className="font-black">{createdBanner.password}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(
                    `Tài khoản Lớp Học Thêm Thăng Tiến\nHọ tên: ${createdBanner.fullName}\nMã đăng nhập: ${createdBanner.studentCode}\nMật khẩu: ${createdBanner.password}`
                  )
                  setCopied(true)
                }}
                className="btn-3d btn-3d-emerald px-3.5 py-1.5 text-xs"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? 'Đã copy' : 'Copy gửi phụ huynh'}</span>
              </button>
              <button
                type="button"
                onClick={() => setCreatedBanner(null)}
                className="btn-3d btn-3d-white px-3 py-1.5 text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        )}

        <div className="study-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-slate-800 font-black">
              <Users className="h-5 w-5 text-indigo-600" />
              <span>Tài khoản hệ thống ({filteredUsers.length})</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm họ tên hoặc mã..."
                  className="pl-9 pr-3 py-2 border-2 border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-indigo-500 w-48 sm:w-56"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) =>
                  setRoleFilter(e.target.value as 'all' | 'student' | 'assistant' | 'admin')
                }
                className="px-3 py-2 border-2 border-slate-200 rounded-xl text-xs font-extrabold bg-white outline-none focus:border-indigo-500"
              >
                <option value="all">Tất cả vai trò</option>
                <option value="student">Học sinh</option>
                <option value="assistant">Trợ giảng</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          {errorMsg ? (
            <div className="p-5">
              <ErrorRetry message={errorMsg} onRetry={fetchUsers} />
            </div>
          ) : loading ? (
            <ListCardSkeleton rows={5} />
          ) : filteredUsers.length === 0 ? (
            <div className="p-10 text-center text-slate-500 font-bold">
              Không tìm thấy tài khoản phù hợp.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <div
                  key={u.id}
                  className="p-4 sm:p-5 flex flex-wrap justify-between items-center gap-3 hover:bg-slate-50/70 transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <h3 className="text-base font-black text-slate-900">{u.full_name}</h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                          u.role === 'admin'
                            ? 'bg-purple-100 text-purple-700'
                            : u.role === 'assistant'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-sky-100 text-sky-700'
                        }`}
                      >
                        {u.role === 'admin'
                          ? 'ADMIN'
                          : u.role === 'assistant'
                          ? 'Trợ giảng'
                          : 'Học sinh'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-bold">
                      Mã đăng nhập:{' '}
                      <span className="text-indigo-600 font-black">{u.student_code}</span>
                    </p>
                    {u.role === 'assistant' && u.permissions && (
                      <div className="flex items-center gap-1.5 text-xs text-amber-700 font-bold pt-0.5">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        <span>
                          {u.permissions.canDeleteAssignment
                            ? 'Được xóa bài tập'
                            : 'Không được xóa bài tập'}{' '}
                          •{' '}
                          {u.permissions.canManageStudents
                            ? 'Quản lý học sinh'
                            : 'Hạn chế quản lý học sinh'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setResetTarget(u)
                        setNewPasswordInput('')
                      }}
                      className="btn-3d btn-3d-white px-3 py-1.5 text-xs"
                    >
                      <KeyRound className="h-3.5 w-3.5 text-indigo-600" />
                      <span>Đặt lại mật khẩu</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(u.id, u.student_code)}
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                      title="Xóa tài khoản"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modal thêm tài khoản mới (Chống trình duyệt autofill nhầm Admin vào form tạo học sinh) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="study-card max-w-md w-full p-6 space-y-4">
            <h2 className="text-xl font-black text-slate-900">Thêm tài khoản mới</h2>

            <form onSubmit={handleCreateUser} autoComplete="off" className="space-y-3.5">
              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                  Họ và tên
                </label>
                <input
                  type="text"
                  name="new_member_fullname"
                  autoComplete="off"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="VD: Nguyễn Minh Khang..."
                  required
                  className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-sm font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                  Mã định danh (ID đăng nhập)
                </label>
                <input
                  type="text"
                  name="new_member_code"
                  autoComplete="off"
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value)}
                  placeholder="VD: HS025 hoặc TA01..."
                  required
                  className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-sm font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                  Mật khẩu ban đầu (sẽ được băm scrypt an toàn)
                </label>
                <input
                  type="text"
                  name="new_member_initial_pass"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu ban đầu..."
                  required
                  className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-sm font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                  Vai trò tài khoản
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'student' | 'assistant' | 'admin')}
                  className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-sm font-bold text-slate-800 bg-white"
                >
                  <option value="student">Học sinh</option>
                  <option value="assistant">Trợ giảng (Có giới hạn quyền)</option>
                  <option value="admin">Quản trị viên phụ (ADMIN)</option>
                </select>
              </div>

              {role === 'assistant' && (
                <div className="p-3 bg-amber-50 rounded-2xl space-y-2 border-2 border-amber-200">
                  <p className="text-xs font-black text-amber-800">Quyền Trợ giảng:</p>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={permissions.canDeleteAssignment}
                      onChange={(e) =>
                        setPermissions({ ...permissions, canDeleteAssignment: e.target.checked })
                      }
                      className="rounded text-indigo-600"
                    />
                    <span>Cho phép xóa bài tập</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={permissions.canManageStudents}
                      onChange={(e) =>
                        setPermissions({ ...permissions, canManageStudents: e.target.checked })
                      }
                      className="rounded text-indigo-600"
                    />
                    <span>Cho phép hỗ trợ quản lý học sinh</span>
                  </label>
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-3d btn-3d-primary px-5 py-2 text-xs sm:text-sm"
                >
                  {submitting ? 'Đang tạo...' : 'Tạo tài khoản'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal đặt lại mật khẩu an toàn */}
      {resetTarget && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="study-card max-w-md w-full p-6 space-y-4">
            <div>
              <h2 className="text-lg font-black text-slate-900">Đặt lại mật khẩu mới</h2>
              <p className="text-xs text-slate-500 font-bold mt-0.5">
                Tài khoản: <span className="text-indigo-600">{resetTarget.full_name}</span> (
                {resetTarget.student_code})
              </p>
            </div>

            <form onSubmit={handleResetPassword} autoComplete="off" className="space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                  Nhập mật khẩu mới
                </label>
                <input
                  type="text"
                  name="reset_member_new_pass"
                  autoComplete="new-password"
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  placeholder="Tối thiểu 4 ký tự..."
                  minLength={4}
                  required
                  className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-sm font-bold text-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={resetting}
                  className="btn-3d btn-3d-primary px-5 py-2 text-xs sm:text-sm"
                >
                  {resetting ? 'Đang lưu...' : 'Lưu mật khẩu mới'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
