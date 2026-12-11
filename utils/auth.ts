import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export const SESSION_COOKIE_NAME = 'tt_session'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 ngày

export interface UserPermissions {
  canDeleteAssignment?: boolean
  canManageStudents?: boolean
}

export interface SessionUser {
  id: string
  student_code: string
  full_name: string
  role: 'student' | 'assistant' | 'admin'
  isMainAdmin: boolean
  permissions?: UserPermissions | null
  exp: number
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim()
  if (secret && secret.length >= 16) return secret

  // Fallback an toàn cho môi trường dev/preview nếu chưa kịp cấu hình SESSION_SECRET
  const fallbackSeed =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    'thang-tien-edu-local-dev-secret'
  return crypto.createHash('sha256').update(`tt-session:${fallbackSeed}`).digest('hex')
}

function safeEqualText(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest()
  const hashB = crypto.createHash('sha256').update(b).digest()
  return crypto.timingSafeEqual(hashA, hashB)
}

/**
 * Băm mật khẩu một chiều bằng scrypt kèm salt ngẫu nhiên 16 byte.
 * Định dạng lưu DB: scrypt:<salt_hex>:<derived_key_hex>
 */
export function hashPassword(plainPassword: string): string {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString('hex')
  return `scrypt:${salt}:${derived}`
}

/**
 * Xác thực mật khẩu hỗ trợ cả mật khẩu đã băm scrypt lẫn mật khẩu cũ dạng plaintext
 * (trả về needsRehash = true để server tự nâng cấp ngầm sang scrypt khi đăng nhập thành công).
 */
export function verifyPassword(
  plainPassword: string,
  storedPassword: string | null | undefined
): { valid: boolean; needsRehash: boolean } {
  const stored = storedPassword || '123456'

  if (stored.startsWith('scrypt:')) {
    const parts = stored.split(':')
    if (parts.length !== 3) return { valid: false, needsRehash: false }
    const [, salt, hashHex] = parts
    try {
      const derived = crypto.scryptSync(plainPassword, salt, 64)
      const storedBuf = Buffer.from(hashHex, 'hex')
      if (derived.length !== storedBuf.length) {
        return { valid: false, needsRehash: false }
      }
      return {
        valid: crypto.timingSafeEqual(derived, storedBuf),
        needsRehash: false,
      }
    } catch {
      return { valid: false, needsRehash: false }
    }
  }

  // Tương thích ngược mật khẩu cũ chưa băm
  const valid = safeEqualText(plainPassword, stored)
  return { valid, needsRehash: valid }
}

/**
 * Xác thực mật khẩu tài khoản ADMIN chính từ biến môi trường Server (không bao giờ lưu cứng trong mã nguồn).
 */
export function verifyMainAdminPassword(plainPassword: string): {
  configured: boolean
  valid: boolean
} {
  const envHash = process.env.ADMIN_PASSWORD_HASH?.trim()
  if (envHash) {
    return {
      configured: true,
      valid: verifyPassword(plainPassword, envHash).valid,
    }
  }

  const envPlain = process.env.ADMIN_PASSWORD?.trim()
  if (envPlain) {
    return {
      configured: true,
      valid: safeEqualText(plainPassword, envPlain),
    }
  }

  return { configured: false, valid: false }
}

export function signSessionToken(
  user: Omit<SessionUser, 'exp'>,
  ttlSeconds: number = SESSION_TTL_SECONDS
): string {
  const payload: SessionUser = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  }
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url')

  return `${encodedPayload}.${signature}`
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 2) return null

  const [encodedPayload, signature] = parts
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url')

  if (!safeEqualText(signature, expectedSig)) return null

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as SessionUser

    if (!parsed.id || !parsed.role || !parsed.exp) return null
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null
    return parsed
  } catch {
    return null
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value
  return verifySessionToken(token)
}

export function setSessionCookie(
  response: NextResponse,
  user: Omit<SessionUser, 'exp'>
): NextResponse {
  const token = signSessionToken(user)
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
  return response
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
  return response
}

export async function requireSession(): Promise<
  { session: SessionUser; error?: never } | { session?: never; error: NextResponse }
> {
  const session = await getSession()
  if (!session) {
    return {
      error: NextResponse.json(
        { error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' },
        { status: 401 }
      ),
    }
  }
  return { session }
}

export async function requireAdmin(): Promise<
  { session: SessionUser; error?: never } | { session?: never; error: NextResponse }
> {
  const auth = await requireSession()
  if (auth.error) return auth
  if (auth.session.role !== 'admin' && auth.session.role !== 'assistant') {
    return {
      error: NextResponse.json(
        { error: 'Bạn không có quyền truy cập khu vực quản trị.' },
        { status: 403 }
      ),
    }
  }
  return { session: auth.session }
}

export async function requireMainAdmin(): Promise<
  { session: SessionUser; error?: never } | { session?: never; error: NextResponse }
> {
  const auth = await requireAdmin()
  if (auth.error) return auth
  if (!auth.session.isMainAdmin) {
    return {
      error: NextResponse.json(
        { error: 'Tính năng này chỉ dành riêng cho Quản trị viên chính (ADMIN).' },
        { status: 403 }
      ),
    }
  }
  return { session: auth.session }
}
