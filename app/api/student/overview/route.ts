import { NextResponse } from 'next/server'
import { requireSession } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'

/**
 * Gom tất cả thẻ thống kê cho Dashboard học sinh trong 1 lần gọi API song song.
 */
export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error

  const studentId = auth.session.id

  try {
    const supabase = createServerSupabase()

    const [
      { data: studentClasses },
      { data: assignments },
      { data: submissions },
      { data: attendance },
      { count: unreadCount },
      { data: leaderboardSetting },
    ] = await Promise.all([
      supabase
        .from('class_students')
        .select('class_id, classes:class_id (class_name)')
        .eq('student_id', studentId),
      supabase.from('assignments').select('id, class_name'),
      supabase
        .from('submissions')
        .select('assignment_id, evaluation')
        .eq('student_id', studentId),
      supabase
        .from('attendance')
        .select('status')
        .eq('student_id', studentId),
      supabase
        .from('notifications')
        .select('id', { count: 'exact', head: true })
        .eq('student_id', studentId)
        .eq('is_read', false),
      supabase
        .from('system_settings')
        .select('value')
        .eq('key', 'leaderboard_public')
        .maybeSingle(),
    ])

    const myClassNames = (studentClasses || [])
      .map((sc: { classes?: { class_name?: string } | { class_name?: string }[] | null }) => {
        if (!sc.classes) return null
        return Array.isArray(sc.classes) ? sc.classes[0]?.class_name : sc.classes.class_name
      })
      .filter(Boolean) as string[]

    const relevantAssignments = (assignments || []).filter((item) => {
      if (!item.class_name || item.class_name === 'Tất cả các lớp' || item.class_name === 'all') {
        return true
      }
      return myClassNames.includes(item.class_name)
    })

    const relevantIds = new Set(relevantAssignments.map((a) => a.id))
    const mySubs = (submissions || []).filter((s) => relevantIds.has(s.assignment_id))
    const needResubmitCount = mySubs.filter((s) => s.evaluation === 'CHƯA ĐẠT').length

    const presentCount = (attendance || []).filter((a) => a.status === 'Present').length
    const lateCount = (attendance || []).filter((a) => a.status === 'Late').length
    const absentCount = (attendance || []).filter((a) => a.status === 'Absent').length

    return NextResponse.json(
      {
        user: auth.session,
        stats: {
          totalAssignments: relevantAssignments.length,
          submittedAssignments: mySubs.length,
          pendingAssignments: Math.max(0, relevantAssignments.length - mySubs.length),
          needResubmitCount,
          presentCount,
          lateCount,
          absentCount,
          unreadNotifications: unreadCount ?? 0,
          leaderboardPublic: leaderboardSetting ? leaderboardSetting.value !== 'false' : true,
          classNames: myClassNames,
        },
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải tổng quan học tập' },
      { status: 500 }
    )
  }
}
