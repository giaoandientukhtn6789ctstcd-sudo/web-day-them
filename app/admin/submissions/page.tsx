'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  CheckCircle,
  FileText,
  ExternalLink,
  Download,
  RotateCw,
  Award,
  AlertCircle,
  Eye,
  Filter,
  BookOpen,
  Users,
} from 'lucide-react'
import { apiFetch, ApiError } from '@/utils/apiClient'
import { getViewingUrl, isImageUrl } from '@/utils/imageOptimizer'
import { ListCardSkeleton, StatCardSkeleton } from '@/components/ui/Skeleton'
import { ErrorRetry } from '@/components/ui/ErrorRetry'

interface ClassItem {
  id: string
  class_name: string
  subject: string | null
  grade: string | null
}

interface AssignmentItem {
  id: string
  title: string
  class_name: string | null
  file_url: string | null
}

interface StudentItem {
  id: string
  full_name: string
  student_code: string
}

interface ClassStudentRel {
  class_id: string
  student_id: string
  stt: number
}

interface SubmissionItem {
  id: string
  assignment_id: string
  student_id: string
  content: string
  file_url: string | null
  resolved_file_urls: string[]
  resolved_assignment_file_url: string | null
  evaluation: string | null
  created_at: string
  users?: { full_name: string; student_code: string } | { full_name: string; student_code: string }[] | null
  assignments?: { id: string; title: string; file_url: string | null; class_name: string | null } | { id: string; title: string; file_url: string | null; class_name: string | null }[] | null
}

interface SubmissionsPayload {
  classes: ClassItem[]
  assignments: AssignmentItem[]
  students: StudentItem[]
  classStudents: ClassStudentRel[]
  submissions: SubmissionItem[]
}

export default function AdminSubmissionsPage() {
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([])
  const [assignments, setAssignments] = useState<AssignmentItem[]>([])
  const [classes, setClasses] = useState<ClassItem[]>([])
  const [classStudents, setClassStudents] = useState<ClassStudentRel[]>([])
  const [allStudents, setAllStudents] = useState<StudentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const [selectedClassId, setSelectedClassId] = useState<string>('all')
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>('all')
  const [onlyPending, setOnlyPending] = useState(false)

  const [previewImages, setPreviewImages] = useState<string[]>([])
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [rotation, setRotation] = useState(0)

  const router = useRouter()

  const fetchInitialData = useCallback(async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const data = await apiFetch<SubmissionsPayload>('/api/admin/submissions')
      setClasses(data.classes || [])
      if (data.classes?.length > 0) {
        setSelectedClassId((prev) => (prev === 'all' ? data.classes[0].id : prev))
      }
      setAssignments(data.assignments || [])
      setAllStudents(data.students || [])
      setClassStudents(data.classStudents || [])
      setSubmissions(data.submissions || [])
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login')
        return
      }
      setErrorMsg(err instanceof ApiError ? err.message : 'Lỗi tải danh sách bài nộp.')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    fetchInitialData()
  }, [fetchInitialData])

  // Chấm điểm Optimistic UI: phản hồi ngay 0ms, không reload lại 5 bảng DB
  const handleUpdateEvaluation = async (id: string, evaluation: string) => {
    const prevList = submissions
    setSubmissions((list) =>
      list.map((s) => (s.id === id ? { ...s, evaluation } : s))
    )

    try {
      await apiFetch('/api/admin/submissions', {
        method: 'PATCH',
        body: JSON.stringify({ id, evaluation }),
      })
    } catch (err) {
      setSubmissions(prevList)
      alert(err instanceof ApiError ? err.message : 'Lỗi cập nhật đánh giá.')
    }
  }

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((sub) => {
      if (onlyPending && sub.evaluation) return false
      if (selectedAssignmentId !== 'all' && sub.assignment_id !== selectedAssignmentId) {
        return false
      }
      if (selectedClassId !== 'all') {
        const cls = classes.find((c) => c.id === selectedClassId)
        const assignObj = Array.isArray(sub.assignments) ? sub.assignments[0] : sub.assignments
        const isAssignmentInClass =
          assignObj?.class_name === cls?.class_name || assignObj?.class_name === 'Tất cả các lớp'
        const isStudentInClass = classStudents.some(
          (cs) => cs.class_id === selectedClassId && cs.student_id === sub.student_id
        )
        if (!isAssignmentInClass && !isStudentInClass) return false
      }
      return true
    })
  }, [submissions, onlyPending, selectedAssignmentId, selectedClassId, classes, classStudents])

  const totalSubmissions = filteredSubmissions.length
  const countGraded = filteredSubmissions.filter((s) => Boolean(s.evaluation)).length
  const gradedPercent = totalSubmissions > 0 ? Math.round((countGraded / totalSubmissions) * 100) : 100
  const countTot = filteredSubmissions.filter((s) => s.evaluation === 'TỐT').length
  const countKha = filteredSubmissions.filter((s) => s.evaluation === 'KHÁ').length
  const countDat = filteredSubmissions.filter((s) => s.evaluation === 'ĐẠT').length
  const countChuaDat = filteredSubmissions.filter((s) => s.evaluation === 'CHƯA ĐẠT').length

  const currentSelectedClass = classes.find((c) => c.id === selectedClassId)
  const studentsInCurrentClass =
    selectedClassId === 'all' ? [] : classStudents.filter((cs) => cs.class_id === selectedClassId)

  const assignmentsForThisClass = assignments.filter((a) => {
    if (selectedClassId === 'all') return true
    return a.class_name === currentSelectedClass?.class_name || a.class_name === 'Tất cả các lớp'
  })

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/admin" className="btn-3d btn-3d-white px-4 py-2 text-xs sm:text-sm">
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại Quản trị</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            Quản lý &amp; Chấm Bài nộp
          </h1>
        </div>

        {/* Bộ lọc + Thanh tiến độ chấm bài */}
        <div className="study-card p-4 space-y-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-indigo-600" />
              <span className="text-xs sm:text-sm font-extrabold text-slate-700">Lớp:</span>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="px-3 py-2 border-2 border-slate-200 rounded-xl bg-white text-xs sm:text-sm font-bold text-slate-800 outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="all">Tất cả các lớp</option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.class_name} {cls.subject ? `(${cls.subject})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-indigo-600" />
              <span className="text-xs sm:text-sm font-extrabold text-slate-700">Bài tập:</span>
              <select
                value={selectedAssignmentId}
                onChange={(e) => setSelectedAssignmentId(e.target.value)}
                className="px-3 py-2 border-2 border-slate-200 rounded-xl bg-white text-xs sm:text-sm font-bold text-slate-800 outline-none focus:border-indigo-500 max-w-[240px] cursor-pointer"
              >
                <option value="all">Tất cả bài tập</option>
                {assignments.map((assign) => (
                  <option key={assign.id} value={assign.id}>
                    {assign.title} ({assign.class_name || 'Chung'})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setOnlyPending((prev) => !prev)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer ${
                onlyPending
                  ? 'bg-amber-500 border-amber-600 text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-amber-300'
              }`}
            >
              {onlyPending ? 'Đang lọc: Chỉ bài chưa chấm' : 'Chỉ xem bài chưa chấm'}
            </button>
          </div>

          <div className="space-y-1.5 pt-1 border-t border-slate-100">
            <div className="flex justify-between text-xs font-extrabold text-slate-600">
              <span>Tiến độ chấm bài trong bộ lọc</span>
              <span className="text-indigo-600">
                {countGraded} / {totalSubmissions} bài đã chấm ({gradedPercent}%)
              </span>
            </div>
            <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${gradedPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Thống kê tổng quan */}
        {loading ? (
          <StatCardSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="study-card p-3.5 text-center">
              <p className="text-xs text-slate-500 font-extrabold">Tổng bài nộp</p>
              <p className="text-2xl font-black text-slate-900 mt-0.5">{totalSubmissions}</p>
            </div>
            <div className="study-card border-emerald-200 bg-emerald-50/50 p-3.5 text-center">
              <p className="text-xs text-emerald-700 font-extrabold">Tốt</p>
              <p className="text-2xl font-black text-emerald-700 mt-0.5">{countTot}</p>
            </div>
            <div className="study-card border-sky-200 bg-sky-50/50 p-3.5 text-center">
              <p className="text-xs text-sky-700 font-extrabold">Khá</p>
              <p className="text-2xl font-black text-sky-700 mt-0.5">{countKha}</p>
            </div>
            <div className="study-card border-amber-200 bg-amber-50/50 p-3.5 text-center">
              <p className="text-xs text-amber-700 font-extrabold">Đạt</p>
              <p className="text-2xl font-black text-amber-700 mt-0.5">{countDat}</p>
            </div>
            <div className="study-card border-rose-200 bg-rose-50/50 p-3.5 text-center col-span-2 md:col-span-1">
              <p className="text-xs text-rose-700 font-extrabold">Chưa đạt</p>
              <p className="text-2xl font-black text-rose-700 mt-0.5">{countChuaDat}</p>
            </div>
          </div>
        )}

        {/* Thống kê theo từng học sinh trong lớp */}
        {!loading && !errorMsg && selectedClassId !== 'all' && currentSelectedClass && (
          <div className="study-card overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-slate-800 font-black">
                <Users className="h-5 w-5 text-indigo-600" />
                <span>Tình hình nộp bài: {currentSelectedClass.class_name}</span>
              </div>
              <span className="text-xs font-extrabold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">
                Tổng bài giao: {assignmentsForThisClass.length} bài
              </span>
            </div>

            {studentsInCurrentClass.length === 0 ? (
              <div className="p-6 text-center text-slate-500 font-bold text-sm">
                Lớp học này chưa có học sinh nào.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-xs font-extrabold text-slate-500 uppercase border-b border-slate-100">
                      <th className="p-3 px-4">STT</th>
                      <th className="p-3">Mã HS</th>
                      <th className="p-3">Họ và tên</th>
                      <th className="p-3 text-center">Đã nộp</th>
                      <th className="p-3 text-center">Còn thiếu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {studentsInCurrentClass.map((cs) => {
                      const studentInfo = allStudents.find((s) => s.id === cs.student_id)
                      const studentSubs = submissions.filter(
                        (sub) =>
                          sub.student_id === cs.student_id &&
                          assignmentsForThisClass.some((a) => a.id === sub.assignment_id)
                      )
                      const submittedCount = studentSubs.length
                      const unsubmittedCount = Math.max(
                        0,
                        assignmentsForThisClass.length - submittedCount
                      )

                      return (
                        <tr key={cs.student_id} className="hover:bg-slate-50/70 transition">
                          <td className="p-3 px-4 font-black text-indigo-600">{cs.stt}</td>
                          <td className="p-3 font-bold text-slate-600">
                            {studentInfo?.student_code || '---'}
                          </td>
                          <td className="p-3 font-extrabold text-slate-900">
                            {studentInfo?.full_name || 'Không rõ'}
                          </td>
                          <td className="p-3 text-center font-black text-emerald-600">
                            {submittedCount} / {assignmentsForThisClass.length}
                          </td>
                          <td className="p-3 text-center">
                            {unsubmittedCount > 0 ? (
                              <span className="px-2.5 py-1 bg-rose-100 text-rose-700 rounded-full text-xs font-black">
                                Thiếu {unsubmittedCount} bài
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-black">
                                Hoàn thành đủ
                              </span>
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
        )}

        {/* Danh sách bài làm chi tiết */}
        <div className="study-card overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center gap-2 text-slate-800 font-black">
            <FileText className="h-5 w-5 text-indigo-600" />
            <span>Bài làm chi tiết ({filteredSubmissions.length})</span>
          </div>

          {errorMsg ? (
            <div className="p-5">
              <ErrorRetry message={errorMsg} onRetry={fetchInitialData} />
            </div>
          ) : loading ? (
            <ListCardSkeleton rows={4} />
          ) : filteredSubmissions.length === 0 ? (
            <div className="p-10 text-center text-slate-500 font-bold">
              Không có bài nộp nào phù hợp với bộ lọc.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredSubmissions.map((sub) => {
                const userObj = Array.isArray(sub.users) ? sub.users[0] : sub.users
                const assignObj = Array.isArray(sub.assignments)
                  ? sub.assignments[0]
                  : sub.assignments
                const fileUrls = sub.resolved_file_urls || []
                const assignmentUrl = sub.resolved_assignment_file_url
                const assignmentViewingUrl = assignmentUrl ? getViewingUrl(assignmentUrl) : null
                const isImageAssign = isImageUrl(assignmentUrl)

                return (
                  <div key={sub.id} className="p-5 space-y-3.5 hover:bg-slate-50/50 transition">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-black text-slate-900">
                            {userObj?.full_name || 'Học sinh'}
                          </span>
                          <span className="text-xs px-2 py-0.5 bg-sky-50 text-sky-700 border border-sky-200 rounded-lg font-extrabold">
                            {userObj?.student_code}
                          </span>
                        </div>
                        <p className="text-xs text-indigo-600 font-extrabold">
                          Bài tập: {assignObj?.title || 'Không rõ tiêu đề'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-bold text-slate-400">
                          {new Date(sub.created_at).toLocaleString('vi-VN')}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-black">
                          <CheckCircle className="h-3.5 w-3.5" />
                          <span>Đã nộp</span>
                        </span>
                      </div>
                    </div>

                    {assignmentUrl && (
                      <div className="p-3 bg-indigo-50/70 rounded-2xl border border-indigo-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 font-extrabold text-indigo-900">
                          <BookOpen className="h-4 w-4 text-indigo-600" />
                          <span>Đề bài gốc của giáo viên</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (isImageAssign) {
                                setPreviewImages([assignmentUrl])
                                setCurrentImageIndex(0)
                                setRotation(0)
                              } else if (assignmentViewingUrl) {
                                window.open(assignmentViewingUrl, '_blank', 'noopener,noreferrer')
                              }
                            }}
                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-extrabold transition cursor-pointer inline-flex items-center gap-1"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Xem đề bài</span>
                          </button>
                          <a
                            href={assignmentUrl}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 bg-white hover:bg-slate-100 text-indigo-700 rounded-xl font-extrabold border border-indigo-200 transition"
                          >
                            Tải đề
                          </a>
                        </div>
                      </div>
                    )}

                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3 text-sm">
                      <div>
                        <span className="font-extrabold text-slate-800">Nội dung: </span>
                        <span className="text-slate-600 font-medium">{sub.content}</span>
                      </div>

                      {fileUrls.length > 0 && (
                        <div className="flex flex-wrap gap-2 items-center">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewImages(fileUrls)
                              setCurrentImageIndex(0)
                              setRotation(0)
                            }}
                            className="btn-3d btn-3d-primary px-3.5 py-1.5 text-xs"
                          >
                            <Eye className="h-4 w-4" />
                            <span>Xem &amp; xoay ảnh bài làm ({fileUrls.length})</span>
                          </button>

                          {fileUrls.map((url, idx) => (
                            <a
                              key={idx}
                              href={url}
                              download
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-extrabold border border-slate-200"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>Tải {idx + 1}</span>
                            </a>
                          ))}
                        </div>
                      )}

                      <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Award className="h-4 w-4 text-indigo-600" />
                          <span className="font-extrabold text-xs text-slate-700">Đánh giá:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {['TỐT', 'KHÁ', 'ĐẠT', 'CHƯA ĐẠT'].map((evalOpt) => {
                              const isActive = sub.evaluation === evalOpt
                              let style =
                                'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                              if (isActive) {
                                if (evalOpt === 'TỐT')
                                  style = 'bg-emerald-600 border-emerald-800 text-white'
                                else if (evalOpt === 'KHÁ')
                                  style = 'bg-sky-600 border-sky-800 text-white'
                                else if (evalOpt === 'ĐẠT')
                                  style = 'bg-amber-500 border-amber-700 text-white'
                                else style = 'bg-rose-600 border-rose-800 text-white'
                              }
                              return (
                                <button
                                  key={evalOpt}
                                  type="button"
                                  onClick={() => handleUpdateEvaluation(sub.id, evalOpt)}
                                  className={`px-3 py-1 rounded-xl border-b-2 text-xs font-black transition cursor-pointer ${style}`}
                                >
                                  {evalOpt}
                                </button>
                              )
                            })}
                          </div>
                        </div>

                        {sub.evaluation === 'CHƯA ĐẠT' && (
                          <div className="inline-flex items-center gap-1.5 text-rose-700 text-xs font-extrabold bg-rose-50 px-3 py-1 rounded-xl border border-rose-200">
                            <AlertCircle className="h-4 w-4" />
                            <span>Học sinh cần nộp lại bài</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal xem và xoay ảnh toàn màn hình */}
      {previewImages.length > 0 && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 flex flex-col items-center justify-between p-4 overflow-hidden">
          <div className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 bg-white/10 backdrop-blur-md px-5 py-3 rounded-2xl text-white">
            <div className="flex items-center gap-3">
              <span className="text-sm font-black">
                Ảnh {currentImageIndex + 1} / {previewImages.length}
              </span>
              {previewImages.length > 1 && (
                <div className="flex gap-1.5">
                  {previewImages.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setCurrentImageIndex(idx)
                        setRotation(0)
                      }}
                      className={`w-7 h-7 rounded-lg text-xs font-black cursor-pointer transition ${
                        currentImageIndex === idx
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white/20 text-white hover:bg-white/30'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setRotation((prev) => (prev + 90) % 360)}
                className="btn-3d btn-3d-primary px-4 py-1.5 text-xs"
              >
                <RotateCw className="h-4 w-4" />
                <span>Xoay ({rotation}°)</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewImages([])}
                className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl text-xs font-extrabold cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>

          <div className="flex-1 w-full flex items-center justify-center overflow-auto p-4">
            <img
              src={previewImages[currentImageIndex]}
              alt="Xem trước bài làm"
              style={{ transform: `rotate(${rotation}deg)`, transition: 'transform 0.25s ease' }}
              className="max-w-full max-h-[80vh] w-auto h-auto object-contain shadow-2xl rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  )
}
