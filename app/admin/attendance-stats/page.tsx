'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, BarChart2, ShieldAlert, Search } from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'

interface AttendanceStatRow {
  id: string
  student_code: string
  full_name: string
  totalAbsent: number
  absentDates: string[]
  totalLate: number
  lateDetails: string[]
}

export default function AttendanceStatsPage() {
  const [stats, setStats] = useState<AttendanceStatRow[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const router = useRouter()

  const fetchStats = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await apiFetch<{ stats: AttendanceStatRow[] }>('/api/admin/attendance/stats')
      setStats(res.stats || [])
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login')
        return
      }
      setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải thống kê chuyên cần.')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return stats
    return stats.filter(
      (st) =>
        st.full_name.toLowerCase().includes(q) || st.student_code.toLowerCase().includes(q)
    )
  }, [stats, search])

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/admin/attendance" className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm">
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại Điểm danh</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <BarChart2 className="h-6 w-6 text-indigo-600" />
            <span>Thống kê Vắng mặt &amp; Đi trễ</span>
          </h1>
        </div>

        <div className="study-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-slate-800 font-black">
              <ShieldAlert className="h-5 w-5 text-amber-500" />
              <span>Bảng tổng hợp cảnh báo chuyên cần ({filtered.length} học sinh)</span>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên hoặc mã học sinh..."
                className="w-full pl-9 pr-3 py-2 border-2 border-slate-200 rounded-xl text-xs sm:text-sm font-bold outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {errorMsg ? (
            <div className="p-5">
              <ErrorRetry message={errorMsg} onRetry={fetchStats} />
            </div>
          ) : loading ? (
            <TableSkeleton rows={6} cols={6} />
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-slate-500 font-bold">
              Chưa có dữ liệu điểm danh phù hợp.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs font-extrabold text-slate-500 uppercase border-b border-slate-100">
                    <th className="p-3.5 px-5">Mã HS</th>
                    <th className="p-3.5">Họ và tên</th>
                    <th className="p-3.5 text-center">Tổng Vắng</th>
                    <th className="p-3.5">Chi tiết ngày vắng</th>
                    <th className="p-3.5 text-center">Tổng Trễ</th>
                    <th className="p-3.5 px-5">Chi tiết ngày trễ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition">
                      <td className="p-3.5 px-5 font-extrabold text-indigo-600">
                        {item.student_code}
                      </td>
                      <td className="p-3.5 font-black text-slate-900">{item.full_name}</td>
                      <td className="p-3.5 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-black ${
                            item.totalAbsent > 0
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {item.totalAbsent} buổi
                        </span>
                      </td>
                      <td className="p-3.5 text-xs font-semibold text-slate-600">
                        {item.absentDates.length > 0 ? (
                          item.absentDates.join(', ')
                        ) : (
                          <span className="text-slate-400 italic">Không có</span>
                        )}
                      </td>
                      <td className="p-3.5 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-black ${
                            item.totalLate > 0
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {item.totalLate} lần
                        </span>
                      </td>
                      <td className="p-3.5 px-5 text-xs font-semibold text-slate-600">
                        {item.lateDetails.length > 0 ? (
                          item.lateDetails.join(', ')
                        ) : (
                          <span className="text-slate-400 italic">Không có</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
