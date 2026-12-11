'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Trash2, Bell } from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'

interface SentNotification {
  id: string
  title: string
  message: string
  created_at: string
  users?: { full_name: string; student_code: string } | { full_name: string; student_code: string }[] | null
}

export default function ManageNotificationsPage() {
  const [notifications, setNotifications] = useState<SentNotification[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const router = useRouter()

  const fetchNotifications = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await apiFetch<{ notifications: SentNotification[] }>('/api/admin/notifications')
      setNotifications(res.notifications || [])
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login')
        return
      }
      setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải danh sách thông báo.')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn thu hồi/xóa thông báo này không?')) return
    const prev = notifications
    setNotifications((list) => list.filter((item) => item.id !== id))
    try {
      await apiFetch(`/api/admin/notifications?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
    } catch (err) {
      setNotifications(prev)
      alert(err instanceof ApiError ? err.message : 'Lỗi khi xóa thông báo.')
    }
  }

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        <div className="study-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin/notifications"
            className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại Gửi dặn dò</span>
          </Link>
          <h1 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
            <Bell className="h-5 w-5 text-indigo-600" />
            <span>Quản lý &amp; Thu hồi Thông báo</span>
          </h1>
        </div>

        <div className="study-card overflow-hidden">
          {errorMsg ? (
            <div className="p-5">
              <ErrorRetry message={errorMsg} onRetry={fetchNotifications} />
            </div>
          ) : loading ? (
            <TableSkeleton rows={5} cols={4} />
          ) : notifications.length === 0 ? (
            <div className="p-10 text-center text-slate-500 font-bold">
              Chưa có thông báo nào được gửi đi.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs font-extrabold text-slate-500 uppercase border-b border-slate-100">
                    <th className="p-3.5 px-5">Thời gian gửi</th>
                    <th className="p-3.5">Học sinh nhận</th>
                    <th className="p-3.5">Tiêu đề &amp; Nội dung</th>
                    <th className="p-3.5 text-center">Thu hồi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {notifications.map((item) => {
                    const u = Array.isArray(item.users) ? item.users[0] : item.users
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition">
                        <td className="p-3.5 px-5 text-xs text-slate-500 font-bold whitespace-nowrap">
                          {new Date(item.created_at).toLocaleString('vi-VN')}
                        </td>
                        <td className="p-3.5 font-extrabold text-indigo-600 whitespace-nowrap">
                          {u ? `${u.full_name} (${u.student_code})` : 'Học sinh'}
                        </td>
                        <td className="p-3.5 space-y-0.5">
                          <p className="font-black text-slate-900 text-sm">{item.title}</p>
                          <p className="text-xs text-slate-600 font-medium">{item.message}</p>
                        </td>
                        <td className="p-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-black transition cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Thu hồi</span>
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
