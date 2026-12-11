import { NextResponse } from 'next/server'
import { createServerSupabase, hasServiceRoleKey } from '@/utils/supabase/admin'

export async function GET() {
  const startedAt = Date.now()
  try {
    const supabase = createServerSupabase()
    // Truy vấn siêu nhẹ để giữ Supabase Free không bị Auto-Pause sau 7 ngày
    const { error } = await supabase.from('system_settings').select('key').limit(1)

    if (error) {
      return NextResponse.json(
        {
          status: 'degraded',
          db: 'error',
          message: error.message,
          latencyMs: Date.now() - startedAt,
          timestamp: new Date().toISOString(),
        },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        }
      )
    }

    return NextResponse.json(
      {
        status: 'ok',
        db: 'connected',
        region: process.env.VERCEL_REGION || 'local',
        serviceRoleConfigured: hasServiceRoleKey(),
        latencyMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    )
  } catch (err) {
    return NextResponse.json(
      {
        status: 'error',
        db: 'unreachable',
        message: err instanceof Error ? err.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      {
        status: 500,
        headers: { 'Cache-Control': 'no-store' },
      }
    )
  }
}
