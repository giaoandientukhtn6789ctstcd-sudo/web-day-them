import { NextResponse } from 'next/server'
import { requireAdmin } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'

export async function GET() {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  try {
    const supabase = createServerSupabase()
    const { data, error } = await supabase
      .from('notifications')
      .select('id, title, message, type, is_read, created_at, users:student_id (full_name, student_code)')
      .order('created_at', { ascending: false })
      .limit(200)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json(
      { notifications: data || [] },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải thông báo đã gửi' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  try {
    const body = await request.json().catch(() => null)
    const title = typeof body?.title === 'string' ? body.title.trim() : ''
    const message = typeof body?.message === 'string' ? body.message.trim() : ''
    const studentIds: string[] = Array.isArray(body?.studentIds)
      ? body.studentIds.filter((id: unknown): id is string => typeof id === 'string' && id.trim().length > 0)
      : []

    if (!title || !message) {
      return NextResponse.json(
        { error: 'Vui lòng nhập đầy đủ tiêu đề và nội dung dặn dò!' },
        { status: 400 }
      )
    }
    if (studentIds.length === 0) {
      return NextResponse.json(
        { error: 'Vui lòng chọn ít nhất một học sinh để gửi dặn dò!' },
        { status: 400 }
      )
    }

    const supabase = createServerSupabase()
    const payloads = studentIds.map((studentId) => ({
      student_id: studentId,
      title,
      message,
      type: 'teacher_note',
    }))

    const { error } = await supabase.from('notifications').insert(payloads)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ ok: true, count: payloads.length })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi gửi thông báo' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')?.trim()
    if (!id) return NextResponse.json({ error: 'Thiếu mã thông báo.' }, { status: 400 })

    const supabase = createServerSupabase()
    const { error } = await supabase.from('notifications').delete().eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi thu hồi thông báo' },
      { status: 500 }
    )
  }
}
