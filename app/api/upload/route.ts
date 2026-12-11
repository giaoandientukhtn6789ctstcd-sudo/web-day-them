import { NextResponse } from 'next/server'
import { requireSession } from '@/utils/auth'
import { createServerSupabase, STORAGE_BUCKET } from '@/utils/supabase/admin'

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024 // 8MB
const ALLOWED_EXTS = new Set(['webp', 'png', 'jpg', 'jpeg', 'pdf', 'doc', 'docx'])

export async function POST(request: Request) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  try {
    const formData = await request.formData()
    const file = formData.get('file')
    const folderRaw = String(formData.get('folder') || 'submissions')
    const folder = folderRaw === 'assignments' ? 'assignments' : 'submissions'

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Không tìm thấy tệp tải lên.' }, { status: 400 })
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'Tệp quá lớn (tối đa 8MB). Vui lòng nén ảnh trước khi tải lên.' },
        { status: 400 }
      )
    }

    const ext = (file.name.split('.').pop() || '').toLowerCase()
    if (!ALLOWED_EXTS.has(ext)) {
      return NextResponse.json(
        { error: 'Định dạng tệp không hỗ trợ. Chỉ chấp nhận WebP, JPG, PNG, PDF, Word.' },
        { status: 400 }
      )
    }

    // Chỉ Admin/Trợ giảng mới được upload vào thư mục đề bài 'assignments'
    if (folder === 'assignments' && auth.session.role === 'student') {
      return NextResponse.json({ error: 'Bạn không có quyền tải lên đề bài.' }, { status: 403 })
    }

    const supabase = createServerSupabase()
    const safePrefix = folder === 'assignments' ? 'assignment' : `submission_${auth.session.id}`
    const fileName = `${safePrefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    let { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(fileName, buffer, {
        contentType: file.type || (ext === 'webp' ? 'image/webp' : 'application/octet-stream'),
        cacheControl: '31536000',
        upsert: true,
      })

    // Fallback an toàn nếu bucket chưa được tạo trước đó (tự tạo bucket công khai nếu có quyền)
    if (uploadError && /bucket|not found/i.test(uploadError.message)) {
      const { error: createBucketError } = await supabase.storage.createBucket(STORAGE_BUCKET, {
        public: true,
      })
      if (!createBucketError) {
        const retry = await supabase.storage.from(STORAGE_BUCKET).upload(fileName, buffer, {
          contentType: file.type || (ext === 'webp' ? 'image/webp' : 'application/octet-stream'),
          cacheControl: '31536000',
          upsert: true,
        })
        uploadError = retry.error
      }
    }

    if (uploadError) {
      return NextResponse.json(
        {
          ok: false,
          fallback: true,
          fileName: file.name,
          error: `Chưa thể lưu tệp lên Supabase Storage (${uploadError.message}). Hãy chạy mục 3 trong file supabase/optimize_and_security.sql để tạo bucket '${STORAGE_BUCKET}'.`,
        },
        { status: 503 }
      )
    }

    const { data: publicUrlData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(fileName)

    return NextResponse.json({
      ok: true,
      url: publicUrlData.publicUrl,
      fileName,
      format: ext,
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải tệp lên máy chủ.' },
      { status: 500 }
    )
  }
}
