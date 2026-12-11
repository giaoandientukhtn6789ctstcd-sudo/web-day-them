import { NextResponse } from 'next/server'
import { requireMainAdmin, verifyMainAdminPassword } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'

export async function GET() {
  const auth = await requireMainAdmin()
  if (auth.error) return auth.error

  try {
    const supabase = createServerSupabase()
    const { data } = await supabase
      .from('system_settings')
      .select('value')
      .eq('key', 'leaderboard_public')
      .maybeSingle()

    return NextResponse.json(
      { leaderboardPublic: data ? data.value !== 'false' : true },
      { headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi tải cấu hình' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  const auth = await requireMainAdmin()
  if (auth.error) return auth.error

  try {
    const body = await request.json().catch(() => null)
    const leaderboardPublic = Boolean(body?.leaderboardPublic)

    const supabase = createServerSupabase()
    const { error } = await supabase
      .from('system_settings')
      .upsert({ key: 'leaderboard_public', value: leaderboardPublic ? 'true' : 'false' })

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true, leaderboardPublic })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi cập nhật cấu hình' },
      { status: 500 }
    )
  }
}

/**
 * Làm sạch dữ liệu chuyển năm học mới — xác thực mật khẩu ADMIN chính trên Server (bỏ hoàn toàn backdoor '123456').
 */
export async function POST(request: Request) {
  const auth = await requireMainAdmin()
  if (auth.error) return auth.error

  try {
    const body = await request.json().catch(() => null)
    const adminPassword = typeof body?.adminPassword === 'string' ? body.adminPassword : ''

    if (!adminPassword) {
      return NextResponse.json(
        { error: 'Vui lòng nhập mật khẩu Admin để xác nhận xóa dữ liệu!' },
        { status: 400 }
      )
    }

    const check = verifyMainAdminPassword(adminPassword)
    if (!check.configured || !check.valid) {
      return NextResponse.json(
        { error: 'Mật khẩu Admin chính không chính xác!' },
        { status: 401 }
      )
    }

    const supabase = createServerSupabase()
    const [{ error: subErr }, { error: attErr }] = await Promise.all([
      supabase.from('submissions').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
      supabase.from('attendance').delete().neq('id', '00000000-0000-0000-0000-000000000000'),
    ])

    if (subErr || attErr) {
      return NextResponse.json(
        { error: subErr?.message || attErr?.message || 'Lỗi làm sạch dữ liệu' },
        { status: 500 }
      )
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Lỗi làm sạch dữ liệu năm học mới' },
      { status: 500 }
    )
  }
}
