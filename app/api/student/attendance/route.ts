import { NextResponse } from 'next/server'
import { requireSession } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error

  try {
    const supabase = createServerSupabase()
    const { data, error } = await supabase
      .from('attendance')
      .select('id, attendance_date, status, check_in_time, late_minutes, classes(class_name, subject)')
      .eq('student_id', auth.session.id)
      .order('attendance_date', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(
      { user: auth.session, attendance: data || [] },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải lịch sử điểm danh' },
      { status: 500 }
    )
  }
}
