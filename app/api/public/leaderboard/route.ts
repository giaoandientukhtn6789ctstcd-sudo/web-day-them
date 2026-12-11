import { NextResponse } from 'next/server'
import { createServerSupabase } from '@/utils/supabase/admin'

/**
 * API công khai đọc Bảng xếp hạng — Tối ưu Vercel CDN Cache (s-maxage=60, SWR=300)
 * Tuyệt đối KHÔNG chọn cột password, không đọc cookie để CDN phục vụ hàng loạt học sinh cùng lúc.
 */
export async function GET() {
  try {
    const supabase = createServerSupabase()

    const { data: setting } = await supabase
      .from('system_settings')
      .select('value')
      .eq('key', 'leaderboard_public')
      .maybeSingle()

    const isPublic = setting ? setting.value !== 'false' : true
    if (!isPublic) {
      return NextResponse.json(
        { isPublic: false, ranking: [] },
        {
          headers: {
            'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120',
          },
        }
      )
    }

    const [{ data: students }, { data: submissions }] = await Promise.all([
      supabase
        .from('users')
        .select('id, full_name, student_code')
        .eq('role', 'student'),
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
      { isPublic: true, ranking, cachedAt: new Date().toISOString() },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải bảng xếp hạng' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    )
  }
}
