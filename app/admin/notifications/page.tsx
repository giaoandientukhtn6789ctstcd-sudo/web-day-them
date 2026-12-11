'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Send, MessageSquare, Bell, Save } from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { clearDraft, loadDraft, saveDraft } from '@/utils/draftStorage'
import { ErrorRetry } from '@/components/ui/ErrorRetry'

interface ClassItem {
  id: string
  class_name: string
  subject: string | null
}

interface StudentLite {
  id: string
  full_name: string
  student_code: string
}

interface ClassRelation {
  class_id: string
  student_id: string
}

const DRAFT_KEY = 'admin_teacher_note'

export default function AdminNotificationsPage() {
  const [classesList, setClassesList] = useState<ClassItem[]>([])
  const [students, setStudents] = useState<StudentLite[]>([])
  const [classStudents, setClassStudents] = useState<ClassRelation[]>([])
  const [loadingInit, setLoadingInit] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const [selectedClassId, setSelectedClassId] = useState<string>('all')
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const router = useRouter()

  const loadData = useCallback(async () => {
    setLoadingInit(true)
    setErrorMsg('')
    try {
      const [classRes, stuRes, relRes] = await Promise.all([
        apiFetch<{ classes: ClassItem[] }>('/api/admin/classes'),
        apiFetch<{ users: StudentLite[] }>('/api/admin/users?role=student&lite=1'),
        apiFetch<{ relations: ClassRelation[] }>('/api/admin/classes/students'),
      ])
      setClassesList(classRes.classes || [])
      setStudents(stuRes.users || [])
      setClassStudents(relRes.relations || [])
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login')
        return
      }
      setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải danh sách học sinh.')
    } finally {
      setLoadingInit(false)
    }
  }, [router])

  useEffect(() => {
    loadData()
    const draft = loadDraft<{ title: string; message: string }>(DRAFT_KEY)
    if (draft) {
      setTitle(draft.title || '')
      setMessage(draft.message || '')
    }
  }, [loadData])

  useEffect(() => {
    if (!title && !message) return
    const timer = setTimeout(() => {
      saveDraft(DRAFT_KEY, { title, message })
    }, 400)
    return () => clearTimeout(timer)
  }, [title, message])

  const filteredStudents =
    selectedClassId === 'all'
      ? students
      : students.filter((st) =>
          classStudents.some(
            (cs) => cs.student_id === st.id && cs.class_id === selectedClassId
          )
        )

  const handleSelectAll = () => {
    const allFilteredIds = filteredStudents.map((st) => st.id)
    const isAllSelected =
      allFilteredIds.length > 0 && allFilteredIds.every((id) => selectedStudentIds.includes(id))

    if (isAllSelected) {
      setSelectedStudentIds((prev) => prev.filter((id) => !allFilteredIds.includes(id)))
    } else {
      setSelectedStudentIds((prev) => Array.from(new Set([...prev, ...allFilteredIds])))
    }
  }

  const handleToggleStudent = (id: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !message.trim()) {
      alert('Vui lòng nhập đầy đủ tiêu đề và nội dung dặn dò!')
      return
    }
    if (selectedStudentIds.length === 0) {
      alert('Vui lòng chọn ít nhất một học sinh để gửi dặn dò!')
      return
    }

    setSending(true)
    try {
      await apiFetch('/api/admin/notifications', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          message: message.trim(),
          studentIds: selectedStudentIds,
        }),
      })
      alert(`Đã gửi dặn dò thành công cho ${selectedStudentIds.length} học sinh!`)
      clearDraft(DRAFT_KEY)
      setTitle('')
      setMessage('')
      setSelectedStudentIds([])
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Lỗi gửi thông báo.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="study-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <Link href="/admin" className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm">
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại Quản trị</span>
          </Link>

          <Link
            href="/admin/notifications/manage"
            className="btn-3d btn-3d-primary px-4 py-2 text-xs sm:text-sm"
          >
            <Bell className="h-4 w-4" />
            <span>Quản lý / Thu hồi thông báo</span>
          </Link>
        </div>

        {errorMsg ? (
          <ErrorRetry message={errorMsg} onRetry={loadData} />
        ) : (
          <form onSubmit={handleSendNotification} className="study-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-indigo-600" />
                <h2 className="text-lg font-black text-slate-900">
                  Gửi Dặn dò đến Học sinh theo Lớp
                </h2>
              </div>
              {(title || message) && (
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  <Save className="h-3 w-3" />
                  <span>Đã lưu nháp</span>
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                Lọc theo Lớp học
              </label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl bg-white text-sm font-bold outline-none focus:border-indigo-500"
              >
                <option value="all">Tất cả các lớp (Toàn bộ học sinh)</option>
                {classesList.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.class_name} {cls.subject ? `(${cls.subject})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700">
                  Chọn học sinh nhận ({selectedStudentIds.length} đã chọn)
                </label>
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-black underline cursor-pointer"
                >
                  {filteredStudents.length > 0 &&
                  filteredStudents.every((st) => selectedStudentIds.includes(st.id))
                    ? 'Bỏ chọn tất cả'
                    : 'Chọn tất cả trong danh sách'}
                </button>
              </div>

              <div className="max-h-56 overflow-y-auto border-2 border-slate-200 rounded-2xl p-2.5 space-y-1.5 bg-slate-50/70">
                {loadingInit ? (
                  <div className="p-4 text-center text-xs font-bold text-slate-400">
                    Đang tải danh sách học sinh...
                  </div>
                ) : filteredStudents.length === 0 ? (
                  <div className="text-center py-4 text-xs font-bold text-slate-500">
                    Không tìm thấy học sinh nào trong lớp này.
                  </div>
                ) : (
                  filteredStudents.map((st) => {
                    const isChecked = selectedStudentIds.includes(st.id)
                    return (
                      <label
                        key={st.id}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border-2 cursor-pointer transition text-sm ${
                          isChecked
                            ? 'bg-indigo-50 border-indigo-300 text-indigo-900'
                            : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-800'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleStudent(st.id)}
                          className="h-4 w-4 text-indigo-600 rounded cursor-pointer"
                        />
                        <span className="font-extrabold">{st.full_name}</span>
                        <span className="text-xs font-bold text-slate-500">
                          ({st.student_code})
                        </span>
                      </label>
                    )
                  })
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                Tiêu đề dặn dò
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Nhắc nhở làm bài tập về nhà..."
                required
                className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-bold outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                Nội dung chi tiết
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Nhập nội dung dặn dò học sinh..."
                rows={4}
                required
                className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl text-sm font-semibold outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="btn-3d btn-3d-primary w-full py-3 text-sm sm:text-base"
            >
              <Send className="h-4 w-4" />
              <span>
                {sending ? 'Đang gửi...' : `Gửi dặn dò (${selectedStudentIds.length} học sinh)`}
              </span>
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
