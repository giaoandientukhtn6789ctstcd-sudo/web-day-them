import { createClient } from '@supabase/supabase-js'

export const STORAGE_BUCKET = 'assignments'

export function hasServiceRoleKey(): boolean {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim())
}

/**
 * Server-only Supabase client cho API Routes.
 * Ưu tiên SUPABASE_SERVICE_ROLE_KEY (bắt buộc khi bật RLS chặt),
 * có fallback an toàn về NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY để test Preview trước khi bật RLS.
 */
export function createServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!url || !key) {
    throw new Error('Thiếu cấu hình biến môi trường Supabase trên server.')
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })
}

export function getPublicStorageUrl(rawUrl: string | null | undefined): string {
  if (!rawUrl) return ''
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, '') || ''
  const cleanPath = rawUrl.replace(/^\/+/, '').split('?')[0]
  if (!baseUrl || !cleanPath) return rawUrl
  return `${baseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${cleanPath}`
}
