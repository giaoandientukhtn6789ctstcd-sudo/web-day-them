import { NextResponse } from 'next/server'
import { requireAdmin } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'

export async function GET() {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  try {
    const supabase = createServerSupabase()
    const [{ data: students }, { data: attendanceData }] = await Promise.all([
      supabase.from('users').select('id, full_name, student_code').eq('role', 'student'),
      supabase
        .from('attendance')
        .select('student_id, attendance_date, status, late_minutes, classes(class_name)')
        .in('status', ['Absent', 'Late'])
        .order('attendance_date', { ascending: false }),
    ])

    const byStudent = new Map<
      string,
      { absentDates: string[]; lateDetails: string[] }
    >()

    for (const rec of attendanceData || []) {
      const key = String(rec.student_id)
      const entry = byStudent.get(key) || { absentDates: [], lateDetails: [] }
      const clsObj = Array.isArray(rec.classes) ? rec.classes[0] : rec.classes
      const classLabel = clsObj?.class_name || 'Lớp'

      if (rec.status === 'Absent') {
        entry.absentDates.push(`${rec.attendance_date} (${classLabel})`)
      } else if (rec.status === 'Late') {
        entry.lateDetails.push(`${rec.attendance_date} (${rec.late_minutes || 0} phút)`)
      }
      byStudent.set(key, entry)
    }

    const stats = (students || [])
      .map((st) => {
        const entry = byStudent.get(String(st.id)) || { absentDates: [], lateDetails: [] }
        return {
          id: st.id,
          student_code: st.student_code,
          full_name: st.full_name,
          totalAbsent: entry.absentDates.length,
          absentDates: entry.absentDates,
          totalLate: entry.lateDetails.length,
          lateDetails: entry.lateDetails,
        }
      })
      .sort((a, b) => b.totalAbsent + b.totalLate - (a.totalAbsent + a.totalLate))

    return NextResponse.json(
      { stats },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải thống kê chuyên cần' },
      { status: 500 }
    )
  }
}
