import { NextResponse } from 'next/server'
import { requireSession } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'

export async function GET() {
  const auth = await requireSession()
  if (auth.error) return auth.error

  try {
    const supabase = createServerSupabase()
    const { data, error } = await supabase
      .from('notifications')
      .select('id, title, message, type, is_read, created_at')
      .eq('student_id', auth.session.id)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Tự động đánh dấu đã đọc trên server
    if (data && data.some((n) => !n.is_read)) {
      await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('student_id', auth.session.id)
        .eq('is_read', false)
    }

    return NextResponse.json(
      { notifications: data || [] },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải thông báo' },
      { status: 500 }
    )
  }
}
