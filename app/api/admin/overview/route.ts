import { NextResponse } from 'next/server'
import { requireAdmin } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'

function getVietnamDateString(): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  return formatter.format(new Date())
}

/**
 * Thống kê nhanh cho Admin Dashboard bằng Promise.all + head:true cực nhẹ.
 */
export async function GET() {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  try {
    const supabase = createServerSupabase()
    const today = getVietnamDateString()

    const [
      { count: totalStudents },
      { count: totalClasses },
      { count: totalAssignments },
      { count: pendingSubmissions },
      { count: todayAttendance },
    ] = await Promise.all([
      supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'student'),
      supabase.from('classes').select('id', { count: 'exact', head: true }),
      supabase.from('assignments').select('id', { count: 'exact', head: true }),
      supabase
        .from('submissions')
        .select('id', { count: 'exact', head: true })
        .is('evaluation', null),
      supabase
        .from('attendance')
        .select('id', { count: 'exact', head: true })
        .eq('attendance_date', today),
    ])

    return NextResponse.json(
      {
        user: auth.session,
        stats: {
          totalStudents: totalStudents ?? 0,
          totalClasses: totalClasses ?? 0,
          totalAssignments: totalAssignments ?? 0,
          pendingSubmissions: pendingSubmissions ?? 0,
          todayAttendance: todayAttendance ?? 0,
          todayDate: today,
        },
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải thống kê quản trị' },
      { status: 500 }
    )
  }
}
