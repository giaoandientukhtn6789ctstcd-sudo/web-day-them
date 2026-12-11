import { NextResponse } from 'next/server'
import { requireAdmin, requireMainAdmin } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'

export async function GET() {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  try {
    const supabase = createServerSupabase()
    const { data, error } = await supabase
      .from('classes')
      .select('id, class_name, subject, grade, schedule, start_time')
      .order('class_name', { ascending: true })

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json(
      { classes: data || [] },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải danh sách lớp' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  const auth = await requireMainAdmin()
  if (auth.error) return auth.error

  try {
    const body = await request.json().catch(() => null)
    const className = typeof body?.class_name === 'string' ? body.class_name.trim() : ''
    const subject = typeof body?.subject === 'string' ? body.subject.trim() : 'Toán'
    const grade = typeof body?.grade === 'string' ? body.grade.trim() : 'Khối 6'
    const schedule = typeof body?.schedule === 'string' ? body.schedule.trim() : 'Chưa có lịch'

    if (!className) {
      return NextResponse.json({ error: 'Vui lòng nhập tên lớp học.' }, { status: 400 })
    }

    const supabase = createServerSupabase()
    const { data, error } = await supabase
      .from('classes')
      .insert([
        {
          class_name: className,
          subject,
          grade,
          schedule,
          start_time: 'Linh hoạt',
        },
      ])
      .select('id, class_name, subject, grade, schedule, start_time')
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true, cls: data })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tạo lớp học' },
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
    if (!id) return NextResponse.json({ error: 'Thiếu mã lớp học.' }, { status: 400 })

    const supabase = createServerSupabase()
    const { error } = await supabase.from('classes').delete().eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi xóa lớp học' },
      { status: 500 }
    )
  }
}
