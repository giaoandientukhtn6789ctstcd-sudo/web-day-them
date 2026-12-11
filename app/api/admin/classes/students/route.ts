import { NextResponse } from 'next/server'
import { requireAdmin, requireMainAdmin } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'

export async function GET(request: Request) {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  try {
    const { searchParams } = new URL(request.url)
    const classId = searchParams.get('classId')?.trim()

    const supabase = createServerSupabase()
    if (classId) {
      const { data, error } = await supabase
        .from('class_students')
        .select('id, class_id, student_id, stt, users:student_id (id, full_name, student_code)')
        .eq('class_id', classId)
        .order('stt', { ascending: true })

      if (error) return NextResponse.json({ error: error.message }, { status: 500 })
      return NextResponse.json({ students: data || [] })
    }

    const { data, error } = await supabase
      .from('class_students')
      .select('id, class_id, student_id, stt')

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ relations: data || [] })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải danh sách học sinh trong lớp' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  const auth = await requireMainAdmin()
  if (auth.error) return auth.error

  try {
    const body = await request.json().catch(() => null)
    const classId = typeof body?.class_id === 'string' ? body.class_id.trim() : ''
    const studentId = typeof body?.student_id === 'string' ? body.student_id.trim() : ''
    const stt = Number(body?.stt) || 1

    if (!classId || !studentId) {
      return NextResponse.json({ error: 'Vui lòng chọn lớp và học sinh.' }, { status: 400 })
    }

    const supabase = createServerSupabase()
    const { error } = await supabase.from('class_students').insert([
      {
        class_id: classId,
        student_id: studentId,
        stt,
      },
    ])

    if (error) {
      return NextResponse.json(
        { error: 'Học sinh đã có trong lớp hoặc lỗi: ' + error.message },
        { status: 400 }
      )
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi thêm học sinh vào lớp' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  const auth = await requireMainAdmin()
  if (auth.error) return auth.error

  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')?.trim()
    if (!id) return NextResponse.json({ error: 'Thiếu mã liên kết lớp.' }, { status: 400 })

    const supabase = createServerSupabase()
    const { error } = await supabase.from('class_students').delete().eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi xóa học sinh khỏi lớp' },
      { status: 500 }
    )
  }
}
