import { NextResponse } from 'next/server'
import { createServerSupabase } from '@/utils/supabase/admin'
import {
  DEFAULT_TET_GREETING,
  DEFAULT_THEME_MODE,
  normalizeTetGreeting,
  normalizeThemeMode,
} from '@/utils/themeConfig'

/**
 * API công khai đọc cấu hình giao diện (Mặc định / Tết Âm Lịch)
 * Phục vụ qua Vercel CDN Cache (s-maxage=60, SWR=300), không đọc cookie để giảm tối đa tải Supabase Free.
 */
export async function GET() {
  try {
    const supabase = createServerSupabase()
    const { data, error } = await supabase
      .from('system_settings')
      .select('key, value')
      .in('key', ['ui_theme', 'tet_greeting'])

    if (error) {
      return NextResponse.json(
        { theme: DEFAULT_THEME_MODE, greeting: DEFAULT_TET_GREETING },
        {
          headers: {
            'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120',
          },
        }
      )
    }

    const map = new Map<string, string>()
    for (const row of data || []) {
      map.set(String(row.key), String(row.value ?? ''))
    }

    const theme = map.has('ui_theme')
      ? normalizeThemeMode(map.get('ui_theme'))
      : DEFAULT_THEME_MODE
    const greeting = map.has('tet_greeting')
      ? normalizeTetGreeting(map.get('tet_greeting'))
      : DEFAULT_TET_GREETING

    return NextResponse.json(
      { theme, greeting },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    )
  } catch {
    return NextResponse.json(
      { theme: DEFAULT_THEME_MODE, greeting: DEFAULT_TET_GREETING },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=120',
        },
      }
    )
  }
}
