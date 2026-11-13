'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { ArrowLeft, Plus, BookOpen, Calendar, Trash2, ExternalLink, Link2 } from 'lucide-react'

export default function AdminAssignmentsPage() {
  const [assignments, setAssignments] = useState<any[]>([])
  const [classesList, setClassesList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)

  // Form states
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [quizLink, setQuizLink] = useState('')
  const [selectedClass, setSelectedClass] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchAssignments()
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    const { data } = await supabase.from('classes').select('*').order('class_name', { ascending: true })
    if (data) setClassesList(data)
  }

  const fetchAssignments = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('assignments')
      .select('*')
      .order('created_at', { ascending: false })

    if (data) setAssignments(data)
    setLoading(false)
  }

  // Hàm tự động nén ảnh đề bài trên trình duyệt giúp giảm dung lượng nhưng vẫn giữ nét chữ và hình học
  const compressImage = (file: File): Promise<File> => {
    return new Promise((resolve) => {
      if (!file.type.startsWith('image/')) {
        resolve(file)
        return
      }

      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = (event) => {
        const img = new Image()
        img.src = event.target?.result as string
        img.onload = () => {
          const canvas = document.createElement('canvas')
          let width = img.width
          let height = img.height

          const MAX_DIMENSION = 1200
          if (width > height && width > MAX_DIMENSION) {
            height = Math.round((height * MAX_DIMENSION) / width)
            width = MAX_DIMENSION
          } else if (height > width && height > MAX_DIMENSION) {
            width = Math.round((width * MAX_DIMENSION) / height)
            height = MAX_DIMENSION
          }

          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext('2d')
          ctx?.drawImage(img, 0, 0, width, height)

          canvas.toBlob(
            (blob) => {
              if (blob) {
                const compressedFile = new File([blob], file.name, {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                })
                resolve(compressedFile)
              } else {
                resolve(file)
              }
            },
            'image/jpeg',
            0.8
          )
        }
      }
    })
  }

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      alert('Vui lòng nhập tiêu đề bài tập!')
      return
    }

    setUploading(true)
    let fileUrl = null

    if (file) {
      try {
        // Tự động nén ảnh trước khi upload lên Supabase
        const processedFile = await compressImage(file)
        const fileExt = processedFile.name.split('.').pop()
        const fileName = `assignment_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`
        const filePath = `${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('assignments')
          .upload(filePath, processedFile, { upsert: true })

        if (uploadError) {
          console.warn('Lỗi storage:', uploadError.message)
        } else {
          const { data: publicUrlData } = supabase.storage
            .from('assignments')
            .getPublicUrl(filePath)
          fileUrl = publicUrlData.publicUrl
        }
      } catch (err) {
        console.error('Lỗi xử lý file:', err)
      }
    }

    let normalizedQuizLink = quizLink.trim()
    if (normalizedQuizLink && !/^https?:\/\//i.test(normalizedQuizLink)) {
      normalizedQuizLink = `https://${normalizedQuizLink}`
    }

    const { error } = await supabase.from('assignments').insert([
      {
        title: title.trim(),
        description: description.trim(),
        quiz_link: normalizedQuizLink || null,
        class_name: selectedClass || 'Tất cả các lớp',
        due_date: dueDate || null,
        file_url: fileUrl || (file ? file.name : null),
      },
    ])

    setUploading(false)

    if (error) {
      alert('Lỗi tạo bài tập: ' + error.message)
    } else {
      setTitle('')
      setDescription('')
      setQuizLink('')
      setSelectedClass('')
      setDueDate('')
      setFile(null)
      setIsModalOpen(false)
      fetchAssignments()
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa bài tập này không?')) {
      await supabase.from('assignments').delete().eq('id', id)
      fetchAssignments()
    }
  }

  const getFileUrl = (fileUrl: string) => {
    if (!fileUrl) return '#'
    if (fileUrl.startsWith('http')) return fileUrl
    const fileName = fileUrl.split('/').pop()?.split('?')[0] || ''
    const { data } = supabase.storage.from('assignments').getPublicUrl(fileName)
    return data.publicUrl
  }

  // Hỗ trợ xem trực tiếp ảnh, file PDF và Word (qua Google Docs Viewer) mà không ép tải về
  const getViewingUrl = (rawUrl: string) => {
    const url = getFileUrl(rawUrl)
    const lowerUrl = url.toLowerCase()
    if (lowerUrl.endsWith('.pdf') || lowerUrl.endsWith('.doc') || lowerUrl.endsWith('.docx')) {
      return `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`
    }
    return url
  }
return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.push('/admin')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Quay lại Quản trị</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow transition font-medium cursor-pointer"
          >
            <Plus className="h-5 w-5" />
            <span>Giao bài tập mới</span>
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center space-x-2 text-gray-700">
            <BookOpen className="h-5 w-5 text-indigo-600" />
            <span className="font-bold">Danh sách bài tập đã giao</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-500">Đang tải danh sách bài tập...</div>
          ) : assignments.length === 0 ? (
            <div className="p-8 text-center text-gray-500">Chưa có bài tập nào được giao.</div>
          ) : (
            <div className="divide-y divide-gray-100">
              {assignments.map((item) => {
                const viewingUrl = item.file_url ? getViewingUrl(item.file_url) : '#'
                const fileName = item.file_url ? (item.file_url.split('/').pop()?.split('?')[0] || '') : ''
                const formattedQuizLink = item.quiz_link
                  ? (item.quiz_link.startsWith('http') ? item.quiz_link : `https://${item.quiz_link}`)
                  : ''

                return (
                  <div key={item.id} className="p-6 flex justify-between items-start hover:bg-gray-50 transition">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-bold text-gray-900">{item.title}</h3>
                        <span className="text-xs px-2.5 py-0.5 bg-indigo-50 text-indigo-700 rounded-full font-semibold">
                          {item.class_name || 'Tất cả các lớp'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{item.description || 'Không có mô tả chi tiết.'}</p>

                      {(item.quiz_link || item.file_url) && (
                        <div className="pt-1.5 flex flex-wrap gap-2">
                          {item.quiz_link && (
                            <a
                              href={formattedQuizLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-xs font-semibold transition shadow-sm border border-purple-100 cursor-pointer"
                            >
                              <Link2 className="h-4 w-4" />
                              <span>Link bài tập trắc nghiệm</span>
                            </a>
                          )}

                          {item.file_url && (
                            <a
                              href={viewingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-semibold transition shadow-sm border border-blue-100 cursor-pointer"
                            >
                              <ExternalLink className="h-4 w-4" />
                              <span>Xem trực tiếp đề: {fileName}</span>
                            </a>
                          )}
                        </div>
                      )}

                      <div className="flex items-center space-x-4 text-xs text-indigo-600 font-medium pt-2">
                        <span className="flex items-center space-x-1">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>Hạn nộp: {item.due_date ? new Date(item.due_date).toLocaleDateString('vi-VN') : 'Không giới hạn'}</span>
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      title="Xóa bài tập"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal Tạo bài tập */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900">Tạo bài tập mới kèm tài liệu</h2>
            
            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Chọn lớp học</label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-gray-800 bg-white"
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Tiêu đề bài tập</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Bài tập Toán đại số chương 1..."
                  required
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-gray-800"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả / Hướng dẫn chi tiết</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Nhập yêu cầu bài tập cho học sinh..."
                  rows={3}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-gray-800"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Link bài tập trắc nghiệm</label>
                <input
                  type="text"
                  value={quizLink}
                  onChange={(e) => setQuizLink(e.target.value)}
                  placeholder="Dán link đề trắc nghiệm (VD: https://web-thi-trac-nghiem...)"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-gray-800"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Đính kèm tệp (Ảnh đề bài sẽ tự động nén nhanh)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                  onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                />
                <p className="text-xs text-gray-400 mt-1">Hỗ trợ các định dạng: PDF, Word (.doc, .docx), Hình ảnh (.png, .jpg)</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hạn nộp bài</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm text-gray-800"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50 text-sm font-medium cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition cursor-pointer"
                >
                  {uploading ? 'Đang nén & tải lên...' : 'Giao bài tập'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}