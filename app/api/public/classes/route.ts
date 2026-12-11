import { NextResponse } from 'next/server'
import { createServerSupabase } from '@/utils/supabase/admin'

/**
 * API đọc danh sách lớp & thời khóa biểu có Vercel CDN Cache (s-maxage=120, SWR=600)
 */
export async function GET() {
  try {
    const supabase = createServerSupabase()
    const { data, error } = await supabase
      .from('classes')
      .select('id, class_name, subject, grade, schedule, start_time')
      .order('class_name', { ascending: true })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(
      { classes: data || [] },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=120, stale-while-revalidate=600',
        },
      }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải danh sách lớp' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    )
  }
}
