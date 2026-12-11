const PREFIX = 'tt_draft_v2:'
const DEFAULT_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7 // 7 ngày

interface StoredDraft<T> {
  data: T
  savedAt: number
}

function getStorage(): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    try {
      return window.sessionStorage
    } catch {
      return null
    }
  }
}

export function saveDraft<T>(key: string, data: T): void {
  const storage = getStorage()
  if (!storage) return
  try {
    const payload: StoredDraft<T> = { data, savedAt: Date.now() }
    storage.setItem(`${PREFIX}${key}`, JSON.stringify(payload))
  } catch {
    // Bỏ qua nếu trình duyệt đầy bộ nhớ hoặc chế độ ẩn danh khóa storage
  }
}

export function loadDraft<T>(key: string, maxAgeMs: number = DEFAULT_MAX_AGE_MS): T | null {
  const storage = getStorage()
  if (!storage) return null
  try {
    const raw = storage.getItem(`${PREFIX}${key}`)
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredDraft<T>
    if (!parsed || typeof parsed.savedAt !== 'number') return null
    if (Date.now() - parsed.savedAt > maxAgeMs) {
      storage.removeItem(`${PREFIX}${key}`)
      return null
    }
    return parsed.data
  } catch {
    return null
  }
}

export function clearDraft(key: string): void {
  const storage = getStorage()
  if (!storage) return
  try {
    storage.removeItem(`${PREFIX}${key}`)
  } catch {
    // Bỏ qua
  }
}
