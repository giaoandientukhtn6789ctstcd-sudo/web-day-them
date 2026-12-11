'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Plus, BookOpen, Calendar, Trash2, ExternalLink, Link2, Save } from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { formatFileSize, getViewingUrl, optimizeImageToWebP } from '@/utils/imageOptimizer'
import { clearDraft, loadDraft, saveDraft } from '@/utils/draftStorage'
import { ListCardSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'

interface ClassOption {
  id: string
  class_name: string
  subject: string | null
}

interface AssignmentRow {
  id: string
  title: string
  description: string | null
  quiz_link: string | null
  class_name: string | null
  due_date: string | null
  file_url: string | null
  resolved_file_url: string | null
  created_at: string
}

interface AssignmentDraft {
  title: string
  description: string
  quizLink: string
  selectedClass: string
  dueDate: string
}

const DRAFT_KEY = 'admin_new_assignment'

export default function AdminAssignmentsPage() {
  const [assignments, setAssignments] = useState<AssignmentRow[]>([])
  const [classesList, setClassesList] = useState<ClassOption[]>([])
  const [canDelete, setCanDelete] = useState(true)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [quizLink, setQuizLink] = useState('')
  const [selectedClass, setSelectedClass] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [fileInfo, setFileInfo] = useState('')
  const [uploading, setUploading] = useState(false)
  const [formError, setFormError] = useState('')

  const router = useRouter()

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await apiFetch<{
        assignments: AssignmentRow[]
        classes: ClassOption[]
        canDelete: boolean
      }>('/api/admin/assignments')
      setAssignments(res.assignments || [])
      setClassesList(res.classes || [])
      setCanDelete(res.canDelete)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login')
        return
      }
      setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải danh sách bài tập.')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    fetchAll()
    const draft = loadDraft<AssignmentDraft>(DRAFT_KEY)
    if (draft) {
      setTitle(draft.title || '')
      setDescription(draft.description || '')
      setQuizLink(draft.quizLink || '')
      setSelectedClass(draft.selectedClass || '')
      setDueDate(draft.dueDate || '')
    }
  }, [fetchAll])

  // Tự động lưu nháp form giao bài tập
  useEffect(() => {
    if (!title && !description && !quizLink) return
    const timer = setTimeout(() => {
      saveDraft<AssignmentDraft>(DRAFT_KEY, {
        title,
        description,
        quizLink,
        selectedClass,
        dueDate,
      })
    }, 400)
    return () => clearTimeout(timer)
  }, [title, description, quizLink, selectedClass, dueDate])

  const handleFileChange = async (selected: File | null) => {
    if (!selected) {
      setFile(null)
      setFileInfo('')
      return
    }
    const result = await optimizeImageToWebP(selected, { maxDimension: 1280, quality: 0.84 })
    setFile(result.file)
    setFileInfo(
      result.format === 'webp' || result.format === 'jpeg'
        ? `Đã nén ${result.format.toUpperCase()}: ${formatFileSize(result.optimizedSize)}${
            result.savedPercent > 0 ? ` (giảm ${result.savedPercent}%)` : ''
          }`
        : `Kích thước: ${formatFileSize(result.optimizedSize)}`
    )
  }

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setFormError('Vui lòng nhập tiêu đề bài tập!')
      return
    }

    setUploading(true)
    setFormError('')

    try {
      let uploadedFileUrl: string | null = null
      if (file) {
        const fd = new FormData()
        fd.append('file', file)
        fd.append('folder', 'assignments')
        const uploadRes = await apiFetch<{ ok: boolean; url?: string }>('/api/upload', {
          method: 'POST',
          body: fd,
          timeoutMs: 25000,
        })
        uploadedFileUrl = uploadRes.url || null
      }

      await apiFetch('/api/admin/assignments', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          quiz_link: quizLink.trim() || null,
          class_name: selectedClass || 'Tất cả các lớp',
          due_date: dueDate || null,
          file_url: uploadedFileUrl,
        }),
      })

      clearDraft(DRAFT_KEY)
      setTitle('')
      setDescription('')
      setQuizLink('')
      setSelectedClass('')
      setDueDate('')
      setFile(null)
      setFileInfo('')
      setIsModalOpen(false)
      await fetchAll()
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Lỗi tạo bài tập.')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa bài tập này không?')) return
    const prev = assignments
    setAssignments((list) => list.filter((a) => a.id !== id))
    try {
      await apiFetch(`/api/admin/assignments?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
    } catch (err) {
      setAssignments(prev)
      alert(err instanceof ApiError ? err.message : 'Lỗi xóa bài tập.')
    }
  }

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
            onClick={() => {
              setFormError('')
              setIsModalOpen(true)
            }}
            className="btn-3d btn-3d-primary px-4 py-2.5 text-xs sm:text-sm"
          >
            <Plus className="h-5 w-5" />
            <span>Giao bài tập mới</span>
          </button>
        </div>

        <div className="study-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-slate-800 font-black">
              <BookOpen className="h-5 w-5 text-indigo-600" />
              <span>Danh sách bài tập đã giao ({assignments.length})</span>
            </div>
          </div>

          {errorMsg ? (
            <div className="p-5">
              <ErrorRetry message={errorMsg} onRetry={fetchAll} />
            </div>
          ) : loading ? (
            <ListCardSkeleton rows={4} />
          ) : assignments.length === 0 ? (
            <div className="p-10 text-center text-slate-500 font-bold">
              Chưa có bài tập nào được giao.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {assignments.map((item) => {
                const resolvedUrl = item.resolved_file_url || ''
                const viewingUrl = resolvedUrl ? getViewingUrl(resolvedUrl) : '#'
                const fileName = item.file_url
                  ? item.file_url.split('/').pop()?.split('?')[0] || 'Tệp đề'
                  : ''
                const formattedQuizLink = item.quiz_link
                  ? item.quiz_link.startsWith('http')
                    ? item.quiz_link
                    : `https://${item.quiz_link}`
                  : ''

                return (
                  <div
                    key={item.id}
                    className="p-5 flex justify-between items-start gap-4 hover:bg-slate-50/70 transition"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center flex-wrap gap-2">
                        <h3 className="text-base sm:text-lg font-black text-slate-900">
                          {item.title}
                        </h3>
                        <span className="text-xs px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full font-extrabold">
                          {item.class_name || 'Tất cả các lớp'}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 font-medium">
                        {item.description || 'Không có mô tả chi tiết.'}
                      </p>

                      {(formattedQuizLink || resolvedUrl) && (
                        <div className="pt-1 flex flex-wrap gap-2">
                          {formattedQuizLink && (
                            <a
                              href={formattedQuizLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl text-xs font-extrabold border border-purple-200 transition"
                            >
                              <Link2 className="h-4 w-4" />
                              <span>Link trắc nghiệm</span>
                            </a>
                          )}

                          {resolvedUrl && (
                            <a
                              href={viewingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-xl text-xs font-extrabold border border-sky-200 transition"
                            >
                              <ExternalLink className="h-4 w-4" />
                              <span>Xem đề: {fileName}</span>
                            </a>
                          )}
                        </div>
                      )}

                      <div className="flex items-center gap-4 text-xs text-indigo-600 font-extrabold pt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>
                            Hạn nộp:{' '}
                            {item.due_date
                              ? new Date(item.due_date).toLocaleDateString('vi-VN')
                              : 'Không giới hạn'}
                          </span>
                        </span>
                      </div>
                    </div>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition cursor-pointer shrink-0"
                        title="Xóa bài tập"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal Giao bài tập mới */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="study-card max-w-lg w-full p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg sm:text-xl font-black text-slate-900">
                Giao bài tập mới
              </h2>
              {(title || description) && (
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  <Save className="h-3 w-3" />
                  <span>Đã lưu nháp</span>
                </span>
              )}
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateAssignment} className="space-y-3.5">
              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                  Chọn lớp học
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-sm font-bold text-slate-800 bg-white"
                >
                  <option value="">-- Tất cả các lớp --</option>
                  {classesList.map((cls) => (
                    <option key={cls.id} value={cls.class_name}>
                      {cls.class_name} {cls.subject ? `(${cls.subject})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                  Tiêu đề bài tập
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Bài tập Toán đại số chương 1..."
                  required
                  className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-sm font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                  Mô tả / Hướng dẫn chi tiết
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Nhập yêu cầu bài tập cho học sinh..."
                  rows={3}
                  className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-sm font-semibold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                  Link bài tập trắc nghiệm (tùy chọn)
                </label>
                <input
                  type="text"
                  value={quizLink}
                  onChange={(e) => setQuizLink(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-sm font-semibold text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                  Đính kèm đề (Ảnh tự nén WebP siêu nhẹ)
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                  onChange={(e) => handleFileChange(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-xs text-slate-600 font-bold file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                />
                {fileInfo && (
                  <p className="text-xs font-extrabold text-emerald-600 mt-1">{fileInfo}</p>
                )}
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-slate-700 mb-1">
                  Hạn nộp bài
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 border-2 border-slate-200 rounded-xl focus:border-indigo-500 outline-none text-sm font-bold text-slate-800"
                />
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
                  disabled={uploading}
                  className="btn-3d btn-3d-primary px-5 py-2 text-xs sm:text-sm"
                >
                  {uploading ? 'Đang tải lên...' : 'Giao bài tập'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
