import { NextResponse } from 'next/server'
import { requireAdmin } from '@/utils/auth'
import { createServerSupabase, getPublicStorageUrl } from '@/utils/supabase/admin'

export async function GET() {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  try {
    const supabase = createServerSupabase()
    const [{ data: assignments, error }, { data: classes }] = await Promise.all([
      supabase
        .from('assignments')
        .select('id, title, description, quiz_link, class_name, due_date, file_url, created_at')
        .order('created_at', { ascending: false }),
      supabase
        .from('classes')
        .select('id, class_name, subject')
        .order('class_name', { ascending: true }),
    ])

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    const normalized = (assignments || []).map((item) => ({
      ...item,
      resolved_file_url: item.file_url ? getPublicStorageUrl(item.file_url) : null,
    }))

    return NextResponse.json(
      {
        assignments: normalized,
        classes: classes || [],
        canDelete:
          auth.session.isMainAdmin ||
          auth.session.role === 'admin' ||
          auth.session.permissions?.canDeleteAssignment !== false,
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải danh sách bài tập' },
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
    const description = typeof body?.description === 'string' ? body.description.trim() : ''
    let quizLink = typeof body?.quiz_link === 'string' ? body.quiz_link.trim() : ''
    const className =
      typeof body?.class_name === 'string' && body.class_name.trim()
        ? body.class_name.trim()
        : 'Tất cả các lớp'
    const dueDate = typeof body?.due_date === 'string' && body.due_date ? body.due_date : null
    const fileUrl = typeof body?.file_url === 'string' && body.file_url ? body.file_url : null

    if (!title) {
      return NextResponse.json({ error: 'Vui lòng nhập tiêu đề bài tập!' }, { status: 400 })
    }

    if (quizLink && !/^https?:\/\//i.test(quizLink)) {
      quizLink = `https://${quizLink}`
    }

    const supabase = createServerSupabase()
    const { data, error } = await supabase
      .from('assignments')
      .insert([
        {
          title,
          description,
          quiz_link: quizLink || null,
          class_name: className,
          due_date: dueDate,
          file_url: fileUrl,
        },
      ])
      .select('id, title, description, quiz_link, class_name, due_date, file_url, created_at')
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({
      ok: true,
      assignment: {
        ...data,
        resolved_file_url: data.file_url ? getPublicStorageUrl(data.file_url) : null,
      },
    })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tạo bài tập' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  const canDelete =
    auth.session.isMainAdmin ||
    auth.session.role === 'admin' ||
    auth.session.permissions?.canDeleteAssignment !== false

  if (!canDelete) {
    return NextResponse.json(
      { error: 'Tài khoản Trợ giảng của bạn không có quyền xóa bài tập.' },
      { status: 403 }
    )
  }

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')?.trim()
    if (!id) return NextResponse.json({ error: 'Thiếu mã bài tập.' }, { status: 400 })

    const supabase = createServerSupabase()
    const { error } = await supabase.from('assignments').delete().eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi xóa bài tập' },
      { status: 500 }
    )
  }
}
