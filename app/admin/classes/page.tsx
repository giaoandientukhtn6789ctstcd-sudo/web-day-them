'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, BookOpen, Plus, Trash2, Users, Clock, Calendar } from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { ListCardSkeleton, TableSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'

interface ClassItem {
  id: string
  class_name: string
  subject: string | null
  grade: string | null
  schedule: string | null
  start_time: string | null
}

interface StudentLite {
  id: string
  full_name: string
  student_code: string
}

interface ClassStudentRow {
  id: string
  stt: number
  users: { id: string; full_name: string; student_code: string } | { id: string; full_name: string; student_code: string }[] | null
}

export default function AdminClassesPage() {
  const [classes, setClasses] = useState<ClassItem[]>([])
  const [selectedClass, setSelectedClass] = useState<ClassItem | null>(null)
  const [classStudents, setClassStudents] = useState<ClassStudentRow[]>([])
  const [allStudents, setAllStudents] = useState<StudentLite[]>([])
  const [loadingClasses, setLoadingClasses] = useState(true)
  const [loadingRoster, setLoadingRoster] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const [className, setClassName] = useState('')
  const [subject, setSubject] = useState('Toán')
  const [grade, setGrade] = useState('Khối 6')
  const [scheduleTimes, setScheduleTimes] = useState<Record<string, string>>({
    'Thứ 2': '17:30',
    'Thứ 3': '',
    'Thứ 4': '17:30',
    'Thứ 5': '',
    'Thứ 6': '19:00',
    'Thứ 7': '',
    'Chủ Nhật': '',
  })

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [sttNumber, setSttNumber] = useState('1')
  const [saving, setSaving] = useState(false)

  const router = useRouter()

  const loadInitial = useCallback(async () => {
    setLoadingClasses(true)
    setErrorMsg('')
    try {
      const [classRes, stuRes] = await Promise.all([
        apiFetch<{ classes: ClassItem[] }>('/api/admin/classes'),
        apiFetch<{ users: StudentLite[] }>('/api/admin/users?role=student&lite=1'),
      ])
      const list = classRes.classes || []
      setClasses(list)
      setAllStudents(stuRes.users || [])
      setSelectedClass((prev) => {
        if (prev && list.some((c) => c.id === prev.id)) return prev
        return list.length > 0 ? list[0] : null
      })
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login')
        return
      }
      setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải danh sách lớp học.')
    } finally {
      setLoadingClasses(false)
    }
  }, [router])

  const loadClassStudents = useCallback(async (classId: string) => {
    setLoadingRoster(true)
    try {
      const res = await apiFetch<{ students: ClassStudentRow[] }>(
        `/api/admin/classes/students?classId=${encodeURIComponent(classId)}`
      )
      const roster = res.students || []
      setClassStudents(roster)
      setSttNumber(String(roster.length + 1))
    } catch {
      setClassStudents([])
    } finally {
      setLoadingRoster(false)
    }
  }, [])

  useEffect(() => {
    loadInitial()
  }, [loadInitial])

  useEffect(() => {
    if (selectedClass) {
      loadClassStudents(selectedClass.id)
    }
  }, [selectedClass, loadClassStudents])

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!className.trim()) return

    const activeSchedules = Object.entries(scheduleTimes)
      .filter(([, time]) => time && time.trim() !== '')
      .map(([day, time]) => `${day}: ${time}`)

    const scheduleString = activeSchedules.length > 0 ? activeSchedules.join(' | ') : 'Chưa có lịch'

    setSaving(true)
    try {
      await apiFetch('/api/admin/classes', {
        method: 'POST',
        body: JSON.stringify({
          class_name: className.trim(),
          subject,
          grade,
          schedule: scheduleString,
        }),
      })
      setClassName('')
      setIsModalOpen(false)
      await loadInitial()
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Lỗi tạo lớp học.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteClass = async (classId: string) => {
    if (!confirm('Bạn có chắc muốn xóa lớp học này không?')) return
    try {
      await apiFetch(`/api/admin/classes?id=${encodeURIComponent(classId)}`, {
        method: 'DELETE',
      })
      if (selectedClass?.id === classId) setSelectedClass(null)
      await loadInitial()
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Lỗi xóa lớp học.')
    }
  }

  const handleAddStudentToClass = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedClass || !selectedStudentId) return

    try {
      await apiFetch('/api/admin/classes/students', {
        method: 'POST',
        body: JSON.stringify({
          class_id: selectedClass.id,
          student_id: selectedStudentId,
          stt: parseInt(sttNumber, 10) || 1,
        }),
      })
      setSelectedStudentId('')
      await loadClassStudents(selectedClass.id)
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Lỗi thêm học sinh vào lớp.')
    }
  }

  const handleRemoveStudent = async (relationId: string) => {
    if (!selectedClass || !confirm('Xóa học sinh này khỏi lớp?')) return
    try {
      await apiFetch(`/api/admin/classes/students?id=${encodeURIComponent(relationId)}`, {
        method: 'DELETE',
      })
      await loadClassStudents(selectedClass.id)
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Lỗi xóa học sinh khỏi lớp.')
    }
  }

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-5">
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
            <Plus className="h-5 w-5" />
            <span>Tạo lớp học mới &amp; TKB</span>
          </button>
        </div>

        {errorMsg ? (
          <ErrorRetry message={errorMsg} onRetry={loadInitial} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="study-card p-5 space-y-4">
              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-indigo-600" />
                <span>Danh sách Lớp học ({classes.length})</span>
              </h2>

              {loadingClasses ? (
                <ListCardSkeleton rows={3} />
              ) : classes.length === 0 ? (
                <p className="text-sm text-slate-500 font-bold">Chưa có lớp học nào.</p>
              ) : (
                <div className="space-y-3">
                  {classes.map((cls) => (
                    <div
                      key={cls.id}
                      onClick={() => setSelectedClass(cls)}
                      className={`p-4 rounded-2xl border-2 transition cursor-pointer space-y-2 ${
                        selectedClass?.id === cls.id
                          ? 'border-indigo-500 bg-indigo-50/70'
                          : 'border-slate-200 hover:border-indigo-300 bg-white'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-black text-slate-900">{cls.class_name}</h3>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteClass(cls.id)
                          }}
                          className="text-rose-500 hover:bg-rose-50 p-1 rounded-lg cursor-pointer"
                          title="Xóa lớp học"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-xs">
                        <span className="px-2.5 py-0.5 bg-sky-100 text-sky-700 rounded-lg font-extrabold">
                          {cls.subject}
                        </span>
                        <span className="px-2.5 py-0.5 bg-purple-100 text-purple-700 rounded-lg font-extrabold">
                          {cls.grade}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 flex items-start gap-1.5 font-semibold">
                        <Clock className="h-3.5 w-3.5 text-indigo-600 shrink-0 mt-0.5" />
                        <span>{cls.schedule}</span>
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-2 study-card p-5 space-y-5">
              {selectedClass ? (
                <>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-4 gap-3">
                    <div>
                      <h2 className="text-xl font-black text-slate-900">
                        {selectedClass.class_name}
                      </h2>
                      <p className="text-xs text-indigo-600 font-extrabold mt-0.5">
                        TKB: {selectedClass.schedule} • Môn: {selectedClass.subject}
                      </p>
                    </div>
                    <Link
                      href="/admin/attendance"
                      className="btn-3d btn-3d-emerald px-4 py-2 text-xs"
                    >
                      Điểm danh lớp này ngay
                    </Link>
                  </div>

                  <form
                    onSubmit={handleAddStudentToClass}
                    className="bg-slate-50 border-2 border-slate-200 p-4 rounded-2xl flex flex-wrap gap-3 items-end"
                  >
                    <div className="flex-1 min-w-[200px]">
                      <label className="block text-xs font-extrabold text-slate-700 mb-1">
                        Chọn học sinh
                      </label>
                      <select
                        value={selectedStudentId}
                        onChange={(e) => setSelectedStudentId(e.target.value)}
                        required
                        className="w-full px-3 py-2 border-2 border-slate-200 rounded-xl bg-white text-sm font-bold outline-none focus:border-indigo-500"
                      >
                        <option value="">-- Chọn học sinh --</option>
                        {allStudents.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.full_name} ({st.student_code})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="w-24">
                      <label className="block text-xs font-extrabold text-slate-700 mb-1">STT</label>
                      <input
                        type="number"
                        value={sttNumber}
                        onChange={(e) => setSttNumber(e.target.value)}
                        required
                        min={1}
                        className="w-full px-3 py-2 border-2 border-slate-200 rounded-xl bg-white text-sm font-bold outline-none focus:border-indigo-500"
                      />
                    </div>

                    <button type="submit" className="btn-3d btn-3d-primary px-4 py-2 text-xs sm:text-sm">
                      Thêm vào lớp
                    </button>
                  </form>

                  <div className="space-y-3">
                    <h3 className="font-black text-slate-800 text-sm flex items-center gap-2">
                      <Users className="h-4 w-4 text-indigo-600" />
                      <span>Danh sách học sinh ({classStudents.length})</span>
                    </h3>

                    {loadingRoster ? (
                      <TableSkeleton rows={4} cols={4} />
                    ) : classStudents.length === 0 ? (
                      <p className="text-sm text-slate-500 font-bold p-6 text-center bg-slate-50 rounded-2xl">
                        Chưa có học sinh trong lớp.
                      </p>
                    ) : (
                      <div className="border-2 border-slate-100 rounded-2xl overflow-hidden">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 text-xs font-extrabold text-slate-500 uppercase border-b border-slate-100">
                              <th className="p-3 px-4">STT</th>
                              <th className="p-3">Mã HS</th>
                              <th className="p-3">Họ và tên</th>
                              <th className="p-3 text-right">Thao tác</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-sm">
                            {classStudents.map((item) => {
                              const u = Array.isArray(item.users) ? item.users[0] : item.users
                              return (
                                <tr key={item.id} className="hover:bg-slate-50/70 transition">
                                  <td className="p-3 px-4 font-black text-indigo-600">{item.stt}</td>
                                  <td className="p-3 font-bold text-slate-600">{u?.student_code}</td>
                                  <td className="p-3 font-black text-slate-900">{u?.full_name}</td>
                                  <td className="p-3 text-right">
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveStudent(item.id)}
                                      className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-xl transition cursor-pointer"
                                    >
                                      <Trash2 className="h-4 w-4" />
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
                </>
              ) : (
                <p className="text-sm text-slate-500 font-bold p-12 text-center">
                  Vui lòng chọn một lớp học bên cột trái hoặc tạo lớp mới.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="study-card max-w-lg w-full p-6 space-y-4 my-8">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-indigo-600" />
              <span>Tạo Lớp Học &amp; Thời Khóa Biểu</span>
            </h2>

            <form onSubmit={handleCreateClass} className="space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                  Tên lớp học
                </label>
                <input
                  type="text"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="VD: Lớp Toán 6A..."
                  required
                  className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-sm font-bold text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                    Môn học
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2.5 border-2 border-slate-200 rounded-xl bg-white text-sm font-bold outline-none focus:border-indigo-500"
                  >
                    <option value="Toán">Toán</option>
                    <option value="Ngữ Văn">Ngữ Văn</option>
                    <option value="Tiếng Anh">Tiếng Anh</option>
                    <option value="Khoa học tự nhiên">Khoa học tự nhiên</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                    Khối lớp
                  </label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full px-3 py-2.5 border-2 border-slate-200 rounded-xl bg-white text-sm font-bold outline-none focus:border-indigo-500"
                  >
                    <option value="Khối 6">Khối 6</option>
                    <option value="Khối 7">Khối 7</option>
                    <option value="Khối 8">Khối 8</option>
                    <option value="Khối 9">Khối 9</option>
                    <option value="Thiếu nhi">Anh văn thiếu nhi</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-black text-slate-800 mb-2">
                  Giờ bắt đầu theo từng thứ trong tuần
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 bg-slate-50 p-3 rounded-2xl border-2 border-slate-200">
                  {Object.keys(scheduleTimes).map((day) => (
                    <div key={day} className="space-y-1">
                      <label className="text-xs font-extrabold text-slate-600">{day}</label>
                      <input
                        type="time"
                        value={scheduleTimes[day]}
                        onChange={(e) =>
                          setScheduleTimes({ ...scheduleTimes, [day]: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 border-2 border-slate-200 rounded-xl bg-white text-xs font-bold outline-none focus:border-indigo-500"
                      />
                    </div>
                  ))}
                </div>
                <p className="text-xs text-slate-400 font-bold mt-1">
                  Để trống nếu không có lịch học vào ngày đó.
                </p>
              </div>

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
                  disabled={saving}
                  className="btn-3d btn-3d-primary px-5 py-2 text-xs sm:text-sm"
                >
                  {saving ? 'Đang tạo...' : 'Tạo lớp'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
