import { NextResponse } from 'next/server'
import { requireSession } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'

/**
 * Học sinh nộp hoặc nộp lại bài tập — Server tự ép student_id từ Cookie và reset evaluation = null
 * để ngăn chặn mọi hành vi gian lận tự chấm điểm phía trình duyệt.
 */
export async function POST(request: Request) {
  const auth = await requireSession()
  if (auth.error) return auth.error

  if (auth.session.role !== 'student') {
    return NextResponse.json(
      { error: 'Chỉ tài khoản học sinh mới có thể nộp bài.' },
      { status: 403 }
    )
  }

  try {
    const body = await request.json().catch(() => null)
    const assignmentId = typeof body?.assignmentId === 'string' ? body.assignmentId.trim() : ''
    const content = typeof body?.content === 'string' ? body.content.trim() : ''
    const fileUrls: string[] = Array.isArray(body?.fileUrls)
      ? body.fileUrls.filter((u: unknown): u is string => typeof u === 'string' && u.trim().length > 0)
      : []

    if (!assignmentId) {
      return NextResponse.json({ error: 'Thiếu mã bài tập.' }, { status: 400 })
    }
    if (!content && fileUrls.length === 0) {
      return NextResponse.json(
        { error: 'Vui lòng nhập nội dung hoặc đính kèm tệp bài làm!' },
        { status: 400 }
      )
    }

    const supabase = createServerSupabase()
    const combinedFileUrl = fileUrls.length > 0 ? fileUrls.join(',') : null

    const { data: existingSub } = await supabase
      .from('submissions')
      .select('id, file_url')
      .eq('assignment_id', assignmentId)
      .eq('student_id', auth.session.id)
      .maybeSingle()

    if (existingSub) {
      const { error: updateError } = await supabase
        .from('submissions')
        .update({
          content: content || 'Nộp bài đính kèm tệp',
          file_url: combinedFileUrl || existingSub.file_url,
          status: 'submitted',
          evaluation: null,
          created_at: new Date().toISOString(),
        })
        .eq('id', existingSub.id)
        .eq('student_id', auth.session.id)

      if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 500 })
      }
      return NextResponse.json({ ok: true, mode: 'updated' })
    }

    const { error: insertError } = await supabase.from('submissions').insert([
      {
        assignment_id: assignmentId,
        student_id: auth.session.id,
        content: content || 'Nộp bài đính kèm tệp',
        file_url: combinedFileUrl,
        status: 'submitted',
        evaluation: null,
      },
    ])

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 })
    }

    return NextResponse.json({ ok: true, mode: 'created' })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi nộp bài tập' },
      { status: 500 }
    )
  }
}
