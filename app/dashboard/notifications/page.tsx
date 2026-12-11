'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Bell, CheckCircle2, AlertTriangle, MessageSquareHeart } from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { ListCardSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'

interface NotificationItem {
  id: string
  title: string
  message: string
  type: string | null
  is_read: boolean
  created_at: string
}

export default function StudentNotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const router = useRouter()

  const loadNotifications = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await apiFetch<{ notifications: NotificationItem[] }>(
        '/api/student/notifications'
      )
      setNotifications(res.notifications || [])
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login')
        return
      }
      setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải hộp thư thông báo.')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    loadNotifications()
  }, [loadNotifications])

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="study-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <Link href="/dashboard" className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm">
            <ArrowLeft className="h-4 w-4" />
            <span>Trang chủ học tập</span>
          </Link>
          <h1 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
            <Bell className="h-5 w-5 text-indigo-600" />
            <span>Hộp thư Thông báo</span>
          </h1>
        </div>

        <div className="study-card p-4 sm:p-5 space-y-3">
          {errorMsg ? (
            <ErrorRetry message={errorMsg} onRetry={loadNotifications} />
          ) : loading ? (
            <ListCardSkeleton rows={4} />
          ) : notifications.length === 0 ? (
            <div className="p-10 text-center text-slate-500 space-y-2">
              <CheckCircle2 className="h-11 w-11 text-emerald-500 mx-auto" />
              <p className="font-extrabold text-slate-700">Bạn chưa có thông báo mới nào.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((item) => {
                const isWarning = item.type === 'warning'
                return (
                  <div
                    key={item.id}
                    className={`p-4 rounded-2xl border-2 flex items-start gap-3 ${
                      isWarning
                        ? 'border-amber-200 bg-amber-50/70'
                        : 'border-indigo-200 bg-indigo-50/60'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-xl shrink-0 ${
                        isWarning ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'
                      }`}
                    >
                      {isWarning ? (
                        <AlertTriangle className="h-5 w-5" />
                      ) : (
                        <MessageSquareHeart className="h-5 w-5" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1 min-w-0">
                      <div className="flex flex-wrap justify-between items-center gap-2">
                        <h3 className="font-black text-slate-900 text-sm">{item.title}</h3>
                        <span className="text-[11px] font-bold text-slate-400">
                          {new Date(item.created_at).toLocaleString('vi-VN')}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 font-semibold">
                        {item.message}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
