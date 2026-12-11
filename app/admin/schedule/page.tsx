'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Calendar, Clock, BookOpen } from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'

interface ClassScheduleItem {
  id: string
  class_name: string
  subject: string | null
  grade: string | null
  schedule: string | null
}

const DAYS_OF_WEEK = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ Nhật']

/**
 * Sửa lỗi tách chuỗi TKB: tách theo dấu ':' ĐẦU TIÊN để giữ trọn vẹn HH:mm (vd: "17:30")
 */
function parseScheduleString(schedule: string | null): Record<string, string> {
  const map: Record<string, string> = {}
  if (!schedule) return map

  const parts = schedule.split('|')
  for (const rawPart of parts) {
    const part = rawPart.trim()
    const firstColon = part.indexOf(':')
    if (firstColon > 0) {
      const day = part.slice(0, firstColon).trim()
      const timeVal = part.slice(firstColon + 1).trim()
      if (day && timeVal) {
        map[day] = timeVal
      }
    }
  }
  return map
}

export default function AdminSchedulePage() {
  const [classes, setClasses] = useState<ClassScheduleItem[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const [todayName, setTodayName] = useState('')

  useEffect(() => {
    const map = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7']
    setTodayName(map[new Date().getDay()])
  }, [])

  const fetchClassesSchedule = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      // Dùng API đọc công khai có Vercel CDN Cache (s-maxage=120, SWR=600)
      const res = await apiFetch<{ classes: ClassScheduleItem[] }>('/api/public/classes')
      setClasses(res.classes || [])
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải thời khóa biểu.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchClassesSchedule()
  }, [fetchClassesSchedule])

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="study-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/admin" className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm">
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại Quản trị</span>
            </Link>
            <Link
              href="/admin/attendance"
              className="btn-3d btn-3d-emerald px-4 py-2 text-xs sm:text-sm"
            >
              <Calendar className="h-4 w-4" />
              <span>Điểm danh lớp học</span>
            </Link>
          </div>
          <h1 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
            <Calendar className="h-6 w-6 text-indigo-600" />
            <span>Thời Khóa Biểu Tuần</span>
          </h1>
        </div>

        <div className="study-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-slate-800 font-black">
              <BookOpen className="h-5 w-5 text-indigo-600" />
              <span>Tổng hợp Lớp &amp; Giờ bắt đầu theo thứ</span>
            </div>
            <span className="text-xs font-extrabold text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
              Hôm nay: {todayName}
            </span>
          </div>

          {errorMsg ? (
            <div className="p-5">
              <ErrorRetry message={errorMsg} onRetry={fetchClassesSchedule} />
            </div>
          ) : loading ? (
            <TableSkeleton rows={5} cols={6} />
          ) : classes.length === 0 ? (
            <div className="p-10 text-center text-slate-500 font-bold">
              Chưa có lớp học nào được tạo.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs font-extrabold text-slate-600 uppercase border-b border-slate-100">
                    <th className="p-3.5 px-5 min-w-[180px]">Lớp học / Môn</th>
                    {DAYS_OF_WEEK.map((day) => (
                      <th
                        key={day}
                        className={`p-3.5 text-center min-w-[120px] border-l border-slate-100 ${
                          day === todayName ? 'bg-sky-100/80 text-sky-800' : ''
                        }`}
                      >
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {classes.map((cls) => {
                    const scheduleMap = parseScheduleString(cls.schedule)
                    return (
                      <tr key={cls.id} className="hover:bg-slate-50/50 transition">
                        <td className="p-3.5 px-5">
                          <div className="font-black text-slate-900">{cls.class_name}</div>
                          <div className="text-xs text-indigo-600 font-extrabold mt-0.5">
                            {cls.subject} ({cls.grade})
                          </div>
                        </td>
                        {DAYS_OF_WEEK.map((day) => {
                          const timeVal =
                            scheduleMap[day] || (cls.schedule?.includes(day) ? 'Có lịch' : '')
                          return (
                            <td
                              key={day}
                              className={`p-3.5 text-center border-l border-slate-100 ${
                                day === todayName ? 'bg-sky-50/50' : ''
                              }`}
                            >
                              {timeVal ? (
                                <span className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-xl text-xs font-black">
                                  <Clock className="h-3 w-3" />
                                  <span>{timeVal}</span>
                                </span>
                              ) : (
                                <span className="text-xs text-slate-300 font-bold">—</span>
                              )}
                            </td>
                          )
                        })}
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
