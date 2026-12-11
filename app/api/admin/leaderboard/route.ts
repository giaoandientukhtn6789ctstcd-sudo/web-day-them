import { NextResponse } from 'next/server'
import { requireAdmin } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'

/**
 * Cho phép Admin / Trợ giảng xem Bảng xếp hạng ngay cả khi đang tạm ẩn với học sinh.
 */
export async function GET() {
  const auth = await requireAdmin()
  if (auth.error) return auth.error

  try {
    const supabase = createServerSupabase()
    const [{ data: setting }, { data: students }, { data: submissions }] = await Promise.all([
      supabase
        .from('system_settings')
        .select('value')
        .eq('key', 'leaderboard_public')
        .maybeSingle(),
      supabase.from('users').select('id, full_name, student_code').eq('role', 'student'),
      supabase.from('submissions').select('student_id, evaluation'),
    ])

    const counts = new Map<string, { total: number; goodCount: number }>()
    for (const sub of submissions || []) {
      const key = String(sub.student_id)
      const prev = counts.get(key) || { total: 0, goodCount: 0 }
      prev.total += 1
      if (sub.evaluation === 'TỐT') prev.goodCount += 1
      counts.set(key, prev)
    }

    const ranking = (students || [])
      .map((st) => {
        const stat = counts.get(String(st.id)) || { total: 0, goodCount: 0 }
        return {
          id: st.id,
          full_name: st.full_name,
          student_code: st.student_code,
          completedCount: stat.total,
          goodCount: stat.goodCount,
        }
      })
      .sort((a, b) => b.completedCount - a.completedCount || b.goodCount - a.goodCount)

    return NextResponse.json(
      {
        isPublic: setting ? setting.value !== 'false' : true,
        ranking,
      },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải bảng xếp hạng' },
      { status: 500 }
    )
  }
}
