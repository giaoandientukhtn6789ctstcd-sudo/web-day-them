'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Clock, Users, Calendar, BookOpen, AlertCircle, BarChart2 } from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { TableSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'

interface ClassItem {
  id: string
  class_name: string
  subject: string | null
  schedule: string | null
  start_time: string | null
}

interface RosterItem {
  stt: number
  users: { id: string; full_name: string; student_code: string } | { id: string; full_name: string; student_code: string }[] | null
}

interface AttendanceRecord {
  class_id: string
  student_id: string
  attendance_date: string
  status: 'Present' | 'Late' | 'Absent'
  check_in_time: string
  late_minutes: number
}

function getLocalTodayYYYYMMDD(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function extractStartTimeFromSchedule(cls: ClassItem | undefined, dateStr: string): string | null {
  if (!cls) return null
  if (cls.schedule && dateStr) {
    // Parse theo giờ địa phương (T00:00:00) tránh lệch thứ do múi giờ UTC
    const dateObj = new Date(`${dateStr}T00:00:00`)
    const dayNames = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7']
    const targetDayName = dayNames[dateObj.getDay()]

    const parts = cls.schedule.split('|')
    for (const part of parts) {
      if (part.includes(targetDayName)) {
        const match = part.match(/\d{1,2}:\d{2}/)
        if (match) return match[0].padStart(5, '0')
      }
    }
  }
  if (cls.start_time && cls.start_time !== 'Linh hoạt') {
    return cls.start_time
  }
  return null
}

export default function AdminAttendancePage() {
  const [classes, setClasses] = useState<ClassItem[]>([])
  const [selectedClassId, setSelectedClassId] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [classStartTime, setClassStartTime] = useState('18:30')
  const [isMainAdmin, setIsMainAdmin] = useState(false)

  const [studentsInClass, setStudentsInClass] = useState<RosterItem[]>([])
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const router = useRouter()

  useEffect(() => {
    const todayStr = getLocalTodayYYYYMMDD()
    setSelectedDate(todayStr)

    Promise.all([
      apiFetch<{ user: { isMainAdmin: boolean } }>('/api/auth/me'),
      apiFetch<{ classes: ClassItem[] }>('/api/admin/classes'),
    ])
      .then(([meRes, classRes]) => {
        setIsMainAdmin(Boolean(meRes.user?.isMainAdmin))
        const list = classRes.classes || []
        setClasses(list)
        if (list.length > 0) {
          setSelectedClassId(list[0].id)
          const found = extractStartTimeFromSchedule(list[0], todayStr)
          if (found) setClassStartTime(found)
        } else {
          setLoading(false)
        }
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) {
          router.replace('/login')
          return
        }
        setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải danh sách lớp.')
        setLoading(false)
      })
  }, [router])

  const fetchClassData = useCallback(async () => {
    if (!selectedClassId || !selectedDate) return
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await apiFetch<{ students: RosterItem[]; records: AttendanceRecord[] }>(
        `/api/admin/attendance?classId=${encodeURIComponent(selectedClassId)}&date=${encodeURIComponent(selectedDate)}`
      )
      setStudentsInClass(res.students || [])
      setAttendanceRecords(res.records || [])
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải danh sách điểm danh.')
    } finally {
      setLoading(false)
    }
  }, [selectedClassId, selectedDate])

  useEffect(() => {
    if (!selectedClassId || !selectedDate) return
    const currentCls = classes.find((c) => c.id === selectedClassId)
    const found = extractStartTimeFromSchedule(currentCls, selectedDate)
    if (found) setClassStartTime(found)
    fetchClassData()
  }, [selectedClassId, selectedDate, classes, fetchClassData])

  const handleStartTimeChange = (newTime: string) => {
    if (!isMainAdmin) {
      alert('Chỉ có ADMIN chính mới có quyền thay đổi giờ bắt đầu!')
      return
    }
    setClassStartTime(newTime)
  }

  // Điểm danh 1 chạm với Optimistic UI siêu mượt
  const handleAttendanceChange = async (studentId: string, status: 'Present' | 'Late' | 'Absent') => {
    const nowTime = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })

    const prevRecords = attendanceRecords
    const optimistic: AttendanceRecord = {
      class_id: selectedClassId,
      student_id: studentId,
      attendance_date: selectedDate,
      status,
      check_in_time: nowTime,
      late_minutes: 0,
    }

    setAttendanceRecords((list) => {
      const exists = list.some((r) => r.student_id === studentId)
      return exists
        ? list.map((r) => (r.student_id === studentId ? optimistic : r))
        : [...list, optimistic]
    })

    try {
      const res = await apiFetch<{ ok: boolean; record: AttendanceRecord }>(
        '/api/admin/attendance',
        {
          method: 'POST',
          body: JSON.stringify({
            classId: selectedClassId,
            studentId,
            attendanceDate: selectedDate,
            status,
            startTime: classStartTime,
          }),
        }
      )
      if (res.record) {
        setAttendanceRecords((list) =>
          list.map((r) => (r.student_id === studentId ? res.record : r))
        )
      }
    } catch (err) {
      setAttendanceRecords(prevRecords)
      alert(err instanceof ApiError ? err.message : 'Lỗi lưu điểm danh.')
    }
  }

  const currentClassInfo = classes.find((c) => c.id === selectedClassId)
  const totalInClass = studentsInClass.length
  const checkedCount = attendanceRecords.length
  const checkedPercent = totalInClass > 0 ? Math.round((checkedCount / totalInClass) * 100) : 0

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="study-card p-4 sm:p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/admin" className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm">
              <ArrowLeft className="h-4 w-4" />
              <span>Quay lại Quản trị</span>
            </Link>
            <Link
              href="/admin/attendance-stats"
              className="btn-3d btn-3d-primary px-4 py-2 text-xs sm:text-sm"
            >
              <BarChart2 className="h-4 w-4" />
              <span>Thống kê Vắng / Trễ</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-indigo-600" />
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="px-3 py-2 border-2 border-slate-200 rounded-xl bg-white text-xs sm:text-sm font-extrabold text-slate-800 outline-none focus:border-indigo-500"
              >
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.class_name} {cls.subject ? `(${cls.subject})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-indigo-600" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-2 border-2 border-slate-200 rounded-xl bg-white text-xs sm:text-sm font-extrabold text-slate-800 outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-indigo-600" />
              <input
                type="time"
                value={classStartTime}
                onChange={(e) => handleStartTimeChange(e.target.value)}
                disabled={!isMainAdmin}
                title={!isMainAdmin ? 'Chỉ ADMIN chính mới có quyền đổi giờ bắt đầu' : 'Giờ bắt đầu'}
                className={`px-3 py-2 border-2 border-slate-200 rounded-xl text-xs sm:text-sm font-extrabold outline-none focus:border-indigo-500 ${
                  !isMainAdmin
                    ? 'bg-slate-100 text-slate-500 cursor-not-allowed'
                    : 'bg-white text-slate-800'
                }`}
              />
            </div>
          </div>
        </div>

        <div className="study-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <div className="flex items-center gap-2 text-slate-900 font-black">
                <Users className="h-5 w-5 text-indigo-600" />
                <span>Điểm danh lớp: {currentClassInfo?.class_name || '...'}</span>
              </div>
              <span className="text-xs font-extrabold bg-sky-50 text-sky-700 border border-sky-200 px-3 py-1 rounded-full">
                Giờ học theo TKB: {classStartTime}
              </span>
            </div>

            {totalInClass > 0 && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-extrabold text-slate-500">
                  <span>Tiến độ điểm danh buổi học</span>
                  <span className="text-emerald-600">
                    {checkedCount} / {totalInClass} học sinh ({checkedPercent}%)
                  </span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${checkedPercent}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {errorMsg ? (
            <div className="p-5">
              <ErrorRetry message={errorMsg} onRetry={fetchClassData} />
            </div>
          ) : loading ? (
            <TableSkeleton rows={6} cols={5} />
          ) : studentsInClass.length === 0 ? (
            <div className="p-10 text-center text-slate-500 space-y-2">
              <AlertCircle className="h-10 w-10 text-amber-500 mx-auto" />
              <p className="font-extrabold">Lớp học này chưa có học sinh nào.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-xs font-extrabold text-slate-500 uppercase border-b border-slate-100">
                    <th className="p-3.5 px-5">STT</th>
                    <th className="p-3.5">Mã HS</th>
                    <th className="p-3.5">Họ và tên</th>
                    <th className="p-3.5 text-center">Điểm danh 1 chạm</th>
                    <th className="p-3.5 px-5">Chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {studentsInClass.map((item) => {
                    const student = Array.isArray(item.users) ? item.users[0] : item.users
                    if (!student) return null
                    const record = attendanceRecords.find((a) => a.student_id === student.id)
                    const status = record ? record.status : 'None'

                    return (
                      <tr key={student.id} className="hover:bg-slate-50/70 transition">
                        <td className="p-3.5 px-5 font-black text-slate-600">{item.stt}</td>
                        <td className="p-3.5 font-extrabold text-indigo-600">
                          {student.student_code}
                        </td>
                        <td className="p-3.5 font-black text-slate-900">{student.full_name}</td>
                        <td className="p-3.5 text-center">
                          <div className="inline-flex rounded-xl p-1 bg-slate-100 gap-1">
                            <button
                              type="button"
                              onClick={() => handleAttendanceChange(student.id, 'Present')}
                              className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                                status === 'Present'
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              Có mặt
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAttendanceChange(student.id, 'Late')}
                              className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                                status === 'Late'
                                  ? 'bg-amber-500 text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              Đi muộn
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAttendanceChange(student.id, 'Absent')}
                              className={`px-3 py-1.5 rounded-lg text-xs font-black transition cursor-pointer ${
                                status === 'Absent'
                                  ? 'bg-rose-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              Vắng mặt
                            </button>
                          </div>
                        </td>
                        <td className="p-3.5 px-5 text-xs font-bold text-slate-600">
                          {record ? (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-0.5 rounded-lg">
                                <Clock className="h-3 w-3 text-indigo-600" />
                                <span>{record.check_in_time}</span>
                              </span>
                              {status === 'Late' && (
                                <p className="text-amber-600 font-black">
                                  Trễ {record.late_minutes || 0} phút
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">Chưa điểm danh</span>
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
