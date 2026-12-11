/**
 * Xác thực HMAC-SHA256 cookie dùng Web Crypto API (tương thích hoàn toàn với Next.js 16 proxy.ts).
 */

export interface ProxySessionPayload {
  id: string
  student_code: string
  full_name: string
  role: 'student' | 'assistant' | 'admin'
  isMainAdmin: boolean
  exp: number
}

export const SESSION_COOKIE_NAME = 'tt_session'

function base64UrlToUint8Array(base64Url: string): Uint8Array {
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

function uint8ArrayToBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function getEdgeSecret(): Promise<string> {
  const secret = process.env.SESSION_SECRET?.trim()
  if (secret && secret.length >= 16) return secret

  const fallbackSeed =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    'thang-tien-edu-local-dev-secret'
  const data = new TextEncoder().encode(`tt-session:${fallbackSeed}`)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function verifySessionEdge(
  token: string | undefined
): Promise<ProxySessionPayload | null> {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 2) return null

  const [encodedPayload, signature] = parts
  try {
    const secret = await getEdgeSecret()
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    )

    const sigBuffer = await crypto.subtle.sign(
      'HMAC',
      key,
      new TextEncoder().encode(encodedPayload)
    )
    const expectedSig = uint8ArrayToBase64Url(new Uint8Array(sigBuffer))

    if (signature.length !== expectedSig.length) return null
    let diff = 0
    for (let i = 0; i < signature.length; i++) {
      diff |= signature.charCodeAt(i) ^ expectedSig.charCodeAt(i)
    }
    if (diff !== 0) return null

    const decoded = new TextDecoder().decode(base64UrlToUint8Array(encodedPayload))
    const parsed = JSON.parse(decoded) as ProxySessionPayload
    if (!parsed.id || !parsed.role || !parsed.exp) return null
    if (parsed.exp < Math.floor(Date.now() / 1000)) return null
    return parsed
  } catch {
    return null
  }
}
