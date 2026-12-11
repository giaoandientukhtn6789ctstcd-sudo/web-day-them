'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar, Clock, CheckCircle, XCircle } from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { StatCardSkeleton, TableSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'

interface AttendanceItem {
  id: string
  attendance_date: string
  status: 'Present' | 'Late' | 'Absent'
  check_in_time: string | null
  late_minutes: number | null
  classes?: { class_name?: string; subject?: string } | { class_name?: string; subject?: string }[] | null
}

interface AttendanceResponse {
  user: { full_name: string; student_code: string }
  attendance: AttendanceItem[]
}

export default function StudentAttendancePage() {
  const [student, setStudent] = useState<{ full_name: string; student_code: string } | null>(null)
  const [attendanceList, setAttendanceList] = useState<AttendanceItem[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const router = useRouter()

  const loadAttendance = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await apiFetch<AttendanceResponse>('/api/student/attendance')
      setStudent(res.user)
      setAttendanceList(res.attendance || [])
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login')
        return
      }
      setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải lịch sử điểm danh.')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    loadAttendance()
  }, [loadAttendance])

  const totalPresent = attendanceList.filter((a) => a.status === 'Present').length
  const totalLate = attendanceList.filter((a) => a.status === 'Late').length
  const totalAbsent = attendanceList.filter((a) => a.status === 'Absent').length
  const total = attendanceList.length
  const onTimePercent = total > 0 ? Math.round((totalPresent / total) * 100) : 100

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="study-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <Link href="/dashboard" className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm">
            <ArrowLeft className="h-4 w-4" />
            <span>Trang chủ học tập</span>
          </Link>
          <div className="text-right">
            <h1 className="text-lg sm:text-xl font-black text-slate-900">
              {student?.full_name || 'Chuyên cần cá nhân'}
            </h1>
            {student?.student_code && (
              <p className="text-xs text-indigo-600 font-extrabold">Mã HS: {student.student_code}</p>
            )}
          </div>
        </div>

        {loading ? (
          <StatCardSkeleton count={3} />
        ) : !errorMsg ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="study-card border-emerald-200 p-4 flex items-center gap-3.5">
                <div className="h-12 w-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-extrabold uppercase">Có mặt đúng giờ</p>
                  <p className="text-2xl font-black text-emerald-700">{totalPresent} buổi</p>
                </div>
              </div>

              <div className="study-card border-amber-200 p-4 flex items-center gap-3.5">
                <div className="h-12 w-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center shrink-0">
                  <Clock className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-extrabold uppercase">Đi trễ</p>
                  <p className="text-2xl font-black text-amber-600">{totalLate} lần</p>
                </div>
              </div>

              <div className="study-card border-rose-200 p-4 flex items-center gap-3.5">
                <div className="h-12 w-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center shrink-0">
                  <XCircle className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-extrabold uppercase">Vắng mặt</p>
                  <p className="text-2xl font-black text-rose-600">{totalAbsent} buổi</p>
                </div>
              </div>
            </div>

            {total > 0 && (
              <div className="study-card p-4 space-y-2">
                <div className="flex justify-between text-xs font-extrabold text-slate-700">
                  <span>Tỷ lệ đi học đúng giờ</span>
                  <span className="text-emerald-600">{onTimePercent}%</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                    style={{ width: `${onTimePercent}%` }}
                  />
                </div>
              </div>
            )}
          </>
        ) : null}

        <div className="study-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 font-black text-slate-800 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-indigo-600" />
            <span>Lịch sử điểm danh chi tiết ({attendanceList.length} buổi)</span>
          </div>

          {errorMsg ? (
            <div className="p-5">
              <ErrorRetry message={errorMsg} onRetry={loadAttendance} />
            </div>
          ) : loading ? (
            <TableSkeleton rows={5} cols={4} />
          ) : attendanceList.length === 0 ? (
            <div className="p-10 text-center text-slate-500 font-bold">
              Chưa có dữ liệu điểm danh nào được ghi nhận.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs font-extrabold text-slate-500 uppercase border-b border-slate-100">
                    <th className="p-3.5 px-5">Ngày học</th>
                    <th className="p-3.5">Lớp học</th>
                    <th className="p-3.5 text-center">Trạng thái</th>
                    <th className="p-3.5 px-5">Chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {attendanceList.map((item) => {
                    const cls = Array.isArray(item.classes) ? item.classes[0] : item.classes
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70 transition">
                        <td className="p-3.5 px-5 font-extrabold text-slate-900">
                          {item.attendance_date}
                        </td>
                        <td className="p-3.5 font-bold text-indigo-600">
                          {cls?.class_name || 'Lớp học'}
                        </td>
                        <td className="p-3.5 text-center">
                          {item.status === 'Present' && (
                            <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-700">
                              Có mặt
                            </span>
                          )}
                          {item.status === 'Late' && (
                            <span className="px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-700">
                              Đi trễ
                            </span>
                          )}
                          {item.status === 'Absent' && (
                            <span className="px-3 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-700">
                              Vắng mặt
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 px-5 text-xs font-semibold text-slate-600">
                          {item.status === 'Present' && <span>Giờ vào: {item.check_in_time}</span>}
                          {item.status === 'Late' && (
                            <span className="font-extrabold text-amber-600">
                              Giờ vào: {item.check_in_time} (Trễ {item.late_minutes || 0} phút)
                            </span>
                          )}
                          {item.status === 'Absent' && (
                            <span className="text-rose-500 italic">Không có mặt tại lớp</span>
                          )}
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
