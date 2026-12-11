export class ApiError extends Error {
  status: number
  isTimeout: boolean

  constructor(message: string, status = 500, isTimeout = false) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.isTimeout = isTimeout
  }
}

export interface ApiFetchOptions extends RequestInit {
  timeoutMs?: number
}

/**
 * Fetch chuẩn hóa kèm timeout (mặc định 12s) để không bao giờ treo màn hình khi mạng yếu.
 */
export async function apiFetch<T>(url: string, options: ApiFetchOptions = {}): Promise<T> {
  const { timeoutMs = 12000, headers, ...rest } = options
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const isFormData = typeof FormData !== 'undefined' && rest.body instanceof FormData
    const mergedHeaders: HeadersInit = isFormData
      ? { ...(headers || {}) }
      : { 'Content-Type': 'application/json', ...(headers || {}) }

    const res = await fetch(url, {
      ...rest,
      headers: mergedHeaders,
      credentials: 'same-origin',
      signal: controller.signal,
    })

    const contentType = res.headers.get('content-type') || ''
    const payload = contentType.includes('application/json')
      ? await res.json().catch(() => null)
      : await res.text().catch(() => null)

    if (!res.ok) {
      const msg =
        (payload && typeof payload === 'object' && 'error' in payload && String(payload.error)) ||
        `Yêu cầu thất bại (Mã ${res.status}). Vui lòng thử lại.`
      throw new ApiError(msg, res.status, false)
    }

    return payload as T
  } catch (err) {
    if (err instanceof ApiError) throw err
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiError(
        'Kết nối quá thời gian chờ. Vui lòng kiểm tra mạng và bấm Thử lại.',
        408,
        true
      )
    }
    throw new ApiError(
      'Không thể kết nối tới máy chủ. Vui lòng kiểm tra mạng và thử lại.',
      0,
      false
    )
  } finally {
    clearTimeout(timer)
  }
}
