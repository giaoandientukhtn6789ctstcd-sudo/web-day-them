import { NextResponse } from 'next/server'
import { requireAdmin } from '@/utils/auth'
import { createServerSupabase, getPublicStorageUrl } from '@/utils/supabase/admin'

const VALID_EVALUATIONS = new Set(['TỐT', 'KHÁ', 'ĐẠT', 'CHƯA ĐẠT'])

/**
 * Tải gom 5 bảng dữ liệu bài nộp song song bằng Promise.all + chỉ lấy cột cần thiết (không select('*')).
 */
export async function GET() {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  try {
    const supabase = createServerSupabase()
    const [
      { data: classes },
      { data: assignments },
      { data: students },
      { data: classStudents },
      { data: submissions },
    ] = await Promise.all([
      supabase
        .from('classes')
        .select('id, class_name, subject, grade')
        .order('class_name', { ascending: true }),
      supabase
        .from('assignments')
        .select('id, title, class_name, file_url, created_at')
        .order('created_at', { ascending: false }),
      supabase.from('users').select('id, full_name, student_code').eq('role', 'student'),
      supabase.from('class_students').select('class_id, student_id, stt').order('stt', { ascending: true }),
      supabase
        .from('submissions')
        .select(
          `
          id, assignment_id, student_id, content, file_url, status, evaluation, created_at,
          users:student_id (full_name, student_code),
          assignments:assignment_id (id, title, file_url, class_name)
        `
        )
        .order('created_at', { ascending: false }),
    ])

    const normalizedSubmissions = (submissions || []).map((sub) => {
      const assignmentObj = Array.isArray(sub.assignments) ? sub.assignments[0] : sub.assignments
      const resolvedSubUrls = sub.file_url
        ? sub.file_url
            .split(',')
            .map((u: string) => getPublicStorageUrl(u.trim()))
            .filter(Boolean)
        : []

      return {
        ...sub,
        resolved_file_urls: resolvedSubUrls,
        resolved_assignment_file_url: assignmentObj?.file_url
          ? getPublicStorageUrl(assignmentObj.file_url)
          : null,
      }
    })

    return NextResponse.json(
      {
        classes: classes || [],
        assignments: assignments || [],
        students: students || [],
        classStudents: classStudents || [],
        submissions: normalizedSubmissions,
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải danh sách bài nộp' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  try {
    const body = await request.json().catch(() => null)
    const id = typeof body?.id === 'string' ? body.id.trim() : ''
    const evaluation = body?.evaluation === null ? null : String(body?.evaluation || '').trim()

    if (!id) {
      return NextResponse.json({ error: 'Thiếu mã bài nộp.' }, { status: 400 })
    }
    if (evaluation !== null && !VALID_EVALUATIONS.has(evaluation)) {
      return NextResponse.json({ error: 'Mức đánh giá không hợp lệ.' }, { status: 400 })
    }

    const supabase = createServerSupabase()
    const { error } = await supabase
      .from('submissions')
      .update({ evaluation })
      .eq('id', id)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true, id, evaluation })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi chấm bài nộp' },
      { status: 500 }
    )
  }
}
