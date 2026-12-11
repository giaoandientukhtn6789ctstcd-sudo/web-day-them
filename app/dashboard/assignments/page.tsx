'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  BookOpen,
  Send,
  CheckCircle,
  ExternalLink,
  Download,
  FileUp,
  Award,
  RefreshCw,
  X,
  Link2,
  Save,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import {
  formatFileSize,
  getViewingUrl,
  isImageUrl,
  optimizeImageToWebP,
} from '@/utils/imageOptimizer'
import { clearDraft, loadDraft, saveDraft } from '@/utils/draftStorage'
import { ListCardSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'

interface SubmissionItem {
  id: string
  assignment_id: string
  content: string
  file_url: string | null
  resolved_file_urls: string[]
  status: string
  evaluation: string | null
  created_at: string
}

interface AssignmentItem {
  id: string
  title: string
  description: string | null
  quiz_link: string | null
  class_name: string | null
  due_date: string | null
  file_url: string | null
  resolved_file_url: string | null
  created_at: string
  submission: SubmissionItem | null
}

interface StagedFile {
  file: File
  previewUrl: string | null
  infoText: string
}

type FilterTab = 'all' | 'pending' | 'resubmit' | 'done'

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState<AssignmentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [filterTab, setFilterTab] = useState<FilterTab>('all')

  const [submittingId, setSubmittingId] = useState<string | null>(null)
  const [answerText, setAnswerText] = useState('')
  const [draftSavedHint, setDraftSavedHint] = useState(false)
  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([])
  const [processingFiles, setProcessingFiles] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const router = useRouter()

  const fetchAssignments = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await apiFetch<{ assignments: AssignmentItem[] }>('/api/student/assignments')
      setAssignments(res.assignments || [])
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
    fetchAssignments()
  }, [fetchAssignments])

  // Tự động lưu nháp vào localStorage khi học sinh gõ nội dung (chống mất dữ liệu khi F5)
  useEffect(() => {
    if (!submittingId) return
    const timer = setTimeout(() => {
      if (answerText.trim()) {
        saveDraft(`assignment_answer:${submittingId}`, answerText)
        setDraftSavedHint(true)
      } else {
        clearDraft(`assignment_answer:${submittingId}`)
        setDraftSavedHint(false)
      }
    }, 350)
    return () => clearTimeout(timer)
  }, [submittingId, answerText])

  // Dọn URL preview tạm khi đóng form
  const clearStagedFiles = () => {
    stagedFiles.forEach((sf) => {
      if (sf.previewUrl) URL.revokeObjectURL(sf.previewUrl)
    })
    setStagedFiles([])
  }

  const openSubmitForm = (item: AssignmentItem) => {
    clearStagedFiles()
    setSubmitError('')
    setSubmittingId(item.id)
    const savedDraft = loadDraft<string>(`assignment_answer:${item.id}`)
    if (savedDraft !== null) {
      setAnswerText(savedDraft)
      setDraftSavedHint(true)
    } else {
      setAnswerText(item.submission?.content || '')
      setDraftSavedHint(false)
    }
  }

  const handleSelectFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    setProcessingFiles(true)
    setSubmitError('')
    try {
      const rawFiles = Array.from(fileList)
      const optimizedList = await Promise.all(
        rawFiles.map(async (raw) => {
          const result = await optimizeImageToWebP(raw, { maxDimension: 1280, quality: 0.82 })
          const previewUrl = result.file.type.startsWith('image/')
            ? URL.createObjectURL(result.file)
            : null
          const infoText =
            result.format === 'webp' || result.format === 'jpeg'
              ? `${result.format.toUpperCase()} • ${formatFileSize(result.optimizedSize)}${
                  result.savedPercent > 0 ? ` (-${result.savedPercent}%)` : ''
                }`
              : formatFileSize(result.optimizedSize)
          return { file: result.file, previewUrl, infoText }
        })
      )
      setStagedFiles((prev) => [...prev, ...optimizedList])
    } finally {
      setProcessingFiles(false)
    }
  }

  const handleRemoveStagedFile = (idx: number) => {
    setStagedFiles((prev) => {
      const target = prev[idx]
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl)
      return prev.filter((_, i) => i !== idx)
    })
  }

  const handleSubmitAssignment = async (assignmentId: string) => {
    if (!answerText.trim() && stagedFiles.length === 0) {
      setSubmitError('Vui lòng nhập nội dung hoặc đính kèm ít nhất 1 ảnh/tệp bài làm!')
      return
    }

    setSubmitting(true)
    setSubmitError('')

    try {
      const uploadedUrls: string[] = []
      for (const sf of stagedFiles) {
        const fd = new FormData()
        fd.append('file', sf.file)
        fd.append('folder', 'submissions')
        const uploadRes = await apiFetch<{ ok: boolean; url?: string; error?: string }>(
          '/api/upload',
          {
            method: 'POST',
            body: fd,
            timeoutMs: 25000,
          }
        )
        if (uploadRes.url) uploadedUrls.push(uploadRes.url)
      }

      await apiFetch('/api/student/submissions', {
        method: 'POST',
        body: JSON.stringify({
          assignmentId,
          content: answerText.trim(),
          fileUrls: uploadedUrls,
        }),
      })

      clearDraft(`assignment_answer:${assignmentId}`)
      clearStagedFiles()
      setAnswerText('')
      setDraftSavedHint(false)
      setSubmittingId(null)
      await fetchAssignments()
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : 'Không thể gửi bài lúc này. Nháp của bạn vẫn được giữ an toàn!'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const stats = useMemo(() => {
    const total = assignments.length
    const done = assignments.filter((a) => Boolean(a.submission)).length
    const pending = total - done
    const resubmit = assignments.filter((a) => a.submission?.evaluation === 'CHƯA ĐẠT').length
    const percent = total > 0 ? Math.round((done / total) * 100) : 0
    return { total, done, pending, resubmit, percent }
  }, [assignments])

  const filteredAssignments = useMemo(() => {
    return assignments.filter((item) => {
      if (filterTab === 'pending') return !item.submission
      if (filterTab === 'resubmit') return item.submission?.evaluation === 'CHƯA ĐẠT'
      if (filterTab === 'done') return Boolean(item.submission)
      return true
    })
  }, [assignments, filterTab])

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/dashboard" className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm">
            <ArrowLeft className="h-4 w-4" />
            <span>Trang chủ học tập</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-indigo-600" />
            <span>Bài tập của tôi</span>
          </h1>
        </div>

        {/* Thanh tiến độ + Bộ lọc & Điều hướng nhanh */}
        <div className="study-card border-indigo-200 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-amber-500" />
                <span>
                  Tiến độ hoàn thành: {stats.done} / {stats.total} bài ({stats.percent}%)
                </span>
              </p>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">
                Ảnh bài làm tự động nén chuẩn WebP siêu nhẹ • Nội dung tự lưu nháp chống mất khi F5
              </p>
            </div>
            <div className="w-full sm:w-56">
              <div className="h-3.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${stats.percent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Bộ lọc nhanh */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: `Tất cả (${stats.total})` },
                { id: 'pending', label: `Chưa nộp (${stats.pending})` },
                { id: 'resubmit', label: `Cần nộp lại (${stats.resubmit})` },
                { id: 'done', label: `Đã nộp (${stats.done})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer ${
                  filterTab === tab.id
                    ? 'bg-indigo-600 border-indigo-700 text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Điều hướng nhanh nhảy tới từng bài nếu có nhiều bài */}
          {!loading && filteredAssignments.length > 3 && (
            <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-extrabold text-slate-400 mr-1">Nhảy nhanh:</span>
              {filteredAssignments.map((a, index) => (
                <a
                  key={a.id}
                  href={`#assign-${a.id}`}
                  className={`h-7 min-w-7 px-2 rounded-lg text-xs font-extrabold inline-flex items-center justify-center border transition ${
                    a.submission?.evaluation === 'CHƯA ĐẠT'
                      ? 'bg-rose-50 border-rose-300 text-rose-700'
                      : a.submission
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-amber-50 border-amber-300 text-amber-700'
                  }`}
                  title={a.title}
                >
                  {index + 1}
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Danh sách bài tập */}
        <div className="study-card overflow-hidden">
          {errorMsg ? (
            <div className="p-5">
              <ErrorRetry message={errorMsg} onRetry={fetchAssignments} />
            </div>
          ) : loading ? (
            <ListCardSkeleton rows={4} />
          ) : filteredAssignments.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto" />
              <p className="font-extrabold text-slate-700">
                {assignments.length === 0
                  ? 'Chưa có bài tập nào được giao cho lớp của bạn.'
                  : 'Không có bài tập nào trong mục lọc này.'}
              </p>
            </div>
          ) : (
            <div className="divide-y-2 divide-slate-100">
              {filteredAssignments.map((item, idx) => {
                const finalUrl = item.resolved_file_url || ''
                const viewingUrl = finalUrl ? getViewingUrl(finalUrl) : '#'
                const fileName = item.file_url
                  ? item.file_url.split('/').pop()?.split('?')[0] || 'Tài liệu đề bài'
                  : ''
                const formattedQuizLink = item.quiz_link
                  ? item.quiz_link.startsWith('http')
                    ? item.quiz_link
                    : `https://${item.quiz_link}`
                  : ''
                const subFileUrls = item.submission?.resolved_file_urls || []
                const evaluation = item.submission?.evaluation
                const hasSavedDraft = Boolean(loadDraft<string>(`assignment_answer:${item.id}`))

                return (
                  <article key={item.id} id={`assign-${item.id}`} className="p-5 sm:p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                      <div className="space-y-2">
                        <div className="flex items-center flex-wrap gap-2">
                          <span className="h-6 min-w-6 px-2 rounded-lg bg-slate-100 text-slate-600 text-xs font-black inline-flex items-center justify-center">
                            #{idx + 1}
                          </span>
                          <h2 className="text-base sm:text-lg font-black text-slate-900">
                            {item.title}
                          </h2>
                          <span className="text-xs px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full font-extrabold">
                            {item.class_name || 'Tất cả các lớp'}
                          </span>
                          {hasSavedDraft && submittingId !== item.id && (
                            <span className="text-[11px] px-2 py-0.5 bg-sky-50 text-sky-700 border border-sky-200 rounded-full font-extrabold">
                              Có bản nháp
                            </span>
                          )}
                        </div>

                        <p className="text-sm text-slate-600 font-medium">
                          {item.description || 'Không có mô tả chi tiết.'}
                        </p>

                        <div className="flex flex-wrap gap-2 pt-1">
                          {formattedQuizLink && (
                            <a
                              href={formattedQuizLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-xl text-xs font-extrabold border border-purple-200 transition"
                            >
                              <Link2 className="h-4 w-4 shrink-0" />
                              <span>Làm bài trắc nghiệm</span>
                              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                            </a>
                          )}

                          {finalUrl && (
                            <>
                              <a
                                href={viewingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-xl text-xs font-extrabold border border-sky-200 transition"
                              >
                                <ExternalLink className="h-4 w-4" />
                                <span>Xem đề ({fileName})</span>
                              </a>
                              <a
                                href={finalUrl}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-extrabold border border-slate-200 transition"
                              >
                                <Download className="h-4 w-4" />
                                <span>Tải về</span>
                              </a>
                            </>
                          )}
                        </div>

                        <p className="text-xs text-indigo-600 font-extrabold">
                          Hạn nộp:{' '}
                          {item.due_date
                            ? new Date(item.due_date).toLocaleDateString('vi-VN')
                            : 'Không giới hạn'}
                        </p>
                      </div>

                      <div className="shrink-0">
                        {item.submission ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-black">
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Đã nộp bài</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-black">
                            Chưa nộp
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Hiển thị bài đã nộp */}
                    {item.submission && (
                      <div className="p-4 bg-slate-50 rounded-2xl space-y-3 text-xs text-slate-700 border-2 border-slate-200">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                          <div className="font-medium">
                            <span className="font-extrabold text-slate-900">Bài làm của bạn: </span>
                            {item.submission.content}
                          </div>
                          {evaluation && (
                            <div
                              className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl font-black text-xs shrink-0 ${
                                evaluation === 'TỐT'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : evaluation === 'KHÁ'
                                  ? 'bg-sky-100 text-sky-800'
                                  : evaluation === 'ĐẠT'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              <Award className="h-4 w-4" />
                              <span>Đánh giá: {evaluation}</span>
                            </div>
                          )}
                        </div>

                        {subFileUrls.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {subFileUrls.map((url, fIdx) => (
                              <a
                                key={fIdx}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 bg-white hover:bg-indigo-50 text-indigo-700 font-extrabold px-3 py-1.5 rounded-xl border border-slate-200 transition"
                              >
                                {isImageUrl(url) ? (
                                  <ImageIcon className="h-3.5 w-3.5" />
                                ) : (
                                  <FileUp className="h-3.5 w-3.5" />
                                )}
                                <span>Tệp {fIdx + 1}</span>
                              </a>
                            ))}
                          </div>
                        )}

                        {evaluation === 'CHƯA ĐẠT' && (
                          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-bold">
                            Bài làm bị đánh giá <b>CHƯA ĐẠT</b>. Bạn hãy bấm <b>Nộp lại bài tập</b>{' '}
                            bên dưới để hoàn thiện lại nhé!
                          </div>
                        )}
                      </div>
                    )}

                    {/* Khu vực nộp bài */}
                    <div>
                      {submittingId === item.id ? (
                        <div className="space-y-3.5 bg-indigo-50/70 p-4 sm:p-5 rounded-2xl border-2 border-indigo-200">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-black text-indigo-900 text-sm">
                              {item.submission ? 'Nộp lại bài tập mới' : 'Nộp bài tập'}
                            </h3>
                            {draftSavedHint && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                <Save className="h-3 w-3" />
                                <span>Đã tự lưu nháp (an toàn khi F5)</span>
                              </span>
                            )}
                          </div>

                          {submitError && (
                            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold">
                              {submitError}
                            </div>
                          )}

                          <textarea
                            value={answerText}
                            onChange={(e) => setAnswerText(e.target.value)}
                            placeholder="Nhập câu trả lời hoặc ghi chú cho giáo viên..."
                            rows={3}
                            className="w-full px-4 py-3 border-2 border-indigo-200 rounded-2xl focus:border-indigo-500 outline-none text-slate-800 text-sm font-semibold bg-white"
                          />

                          <div className="space-y-2">
                            <label className="block text-xs font-extrabold text-slate-700">
                              Chụp hoặc chọn nhiều ảnh bài làm (tự động nén WebP siêu nhẹ &amp; cộng dồn)
                            </label>
                            <input
                              type="file"
                              multiple
                              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp,image/*"
                              onChange={async (e) => {
                                await handleSelectFiles(e.target.files)
                                e.target.value = ''
                              }}
                              className="w-full text-xs text-slate-600 font-bold file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-extrabold file:bg-indigo-600 file:text-white hover:file:bg-indigo-700 cursor-pointer"
                            />

                            {processingFiles && (
                              <p className="text-xs font-extrabold text-indigo-600">
                                Đang nén ảnh sang WebP siêu nhẹ...
                              </p>
                            )}

                            {stagedFiles.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                {stagedFiles.map((sf, fIdx) => (
                                  <div
                                    key={fIdx}
                                    className="flex items-center justify-between gap-2 bg-white p-2 rounded-xl border border-indigo-200"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      {sf.previewUrl ? (
                                        <img
                                          src={sf.previewUrl}
                                          alt={sf.file.name}
                                          className="h-10 w-10 rounded-lg object-cover border border-slate-200 shrink-0"
                                        />
                                      ) : (
                                        <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                          <FileUp className="h-5 w-5" />
                                        </div>
                                      )}
                                      <div className="min-w-0">
                                        <p className="text-xs font-extrabold text-slate-800 truncate">
                                          {sf.file.name}
                                        </p>
                                        <p className="text-[11px] font-bold text-emerald-600">
                                          {sf.infoText}
                                        </p>
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveStagedFile(fIdx)}
                                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer shrink-0"
                                      title="Xóa tệp này"
                                    >
                                      <X className="h-4 w-4" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex justify-end gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                clearStagedFiles()
                                setSubmittingId(null)
                                setSubmitError('')
                              }}
                              className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm"
                            >
                              Đóng (giữ nháp)
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSubmitAssignment(item.id)}
                              disabled={submitting || processingFiles}
                              className="btn-3d btn-3d-emerald px-5 py-2 text-xs sm:text-sm"
                            >
                              <Send className="h-4 w-4" />
                              <span>{submitting ? 'Đang gửi bài...' : 'Xác nhận gửi bài'}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openSubmitForm(item)}
                          className={`btn-3d px-4 py-2 text-xs sm:text-sm ${
                            evaluation === 'CHƯA ĐẠT'
                              ? 'btn-3d-rose'
                              : item.submission
                              ? 'btn-3d-white'
                              : 'btn-3d-primary'
                          }`}
                        >
                          {item.submission ? (
                            <>
                              <RefreshCw className="h-4 w-4" />
                              <span>Nộp lại bài tập</span>
                            </>
                          ) : (
                            <>
                              <Send className="h-4 w-4" />
                              <span>{hasSavedDraft ? 'Tiếp tục làm (có nháp)' : 'Nộp bài tập này'}</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
