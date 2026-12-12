import { NextResponse } from 'next/server'
import { requireMainAdmin, verifyMainAdminPassword } from '@/utils/auth'
import { createServerSupabase } from '@/utils/supabase/admin'
import {
  DEFAULT_TET_GREETING,
  DEFAULT_THEME_MODE,
  normalizeTetGreeting,
  normalizeThemeMode,
} from '@/utils/themeConfig'

export async function GET() {
  const auth = await requireMainAdmin()
  if (auth.error) return auth.error

  try {
    const supabase = createServerSupabase()
    const { data } = await supabase
      .from('system_settings')
      .select('key, value')
      .in('key', ['leaderboard_public', 'ui_theme', 'tet_greeting'])

    const map = new Map<string, string>()
    for (const row of data || []) {
      map.set(String(row.key), String(row.value ?? ''))
    }

    const leaderboardPublic = map.has('leaderboard_public')
      ? map.get('leaderboard_public') !== 'false'
      : true
    const uiTheme = map.has('ui_theme')
      ? normalizeThemeMode(map.get('ui_theme'))
      : DEFAULT_THEME_MODE
    const tetGreeting = map.has('tet_greeting')
      ? normalizeTetGreeting(map.get('tet_greeting'))
      : DEFAULT_TET_GREETING

    return NextResponse.json(
      { leaderboardPublic, uiTheme, tetGreeting },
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
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Dữ liệu cấu hình không hợp lệ' }, { status: 400 })
    }

    const rows: Array<{ key: string; value: string }> = []
    const updated: Record<string, unknown> = { ok: true }

    if (typeof body.leaderboardPublic === 'boolean') {
      rows.push({
        key: 'leaderboard_public',
        value: body.leaderboardPublic ? 'true' : 'false',
      })
      updated.leaderboardPublic = body.leaderboardPublic
    }

    if (body.uiTheme === 'tet' || body.uiTheme === 'default') {
      rows.push({
        key: 'ui_theme',
        value: body.uiTheme,
      })
      updated.uiTheme = body.uiTheme
    }

    if (typeof body.tetGreeting === 'string') {
      const normalizedGreeting = normalizeTetGreeting(body.tetGreeting)
      rows.push({
        key: 'tet_greeting',
        value: normalizedGreeting,
      })
      updated.tetGreeting = normalizedGreeting
    }

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Không có cấu hình nào cần cập nhật' }, { status: 400 })
    }

    const supabase = createServerSupabase()
    const { error } = await supabase.from('system_settings').upsert(rows)

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(updated)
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
