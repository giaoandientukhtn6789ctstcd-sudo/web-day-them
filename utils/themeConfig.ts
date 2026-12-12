export type ThemeMode = 'tet' | 'default'

export interface PublicThemeConfig {
  theme: ThemeMode
  greeting: string
}

export const DEFAULT_THEME_MODE: ThemeMode = 'tet'
export const DEFAULT_TET_GREETING = 'Chúc Mừng Năm Mới • Khai Xuân Rạng Rỡ'

export const THEME_STORAGE_KEY = 'tt_ui_theme_v1'
export const EFFECTS_STORAGE_KEY = 'tt_tet_effects_v1'

export function normalizeThemeMode(raw: unknown): ThemeMode {
  return raw === 'default' ? 'default' : 'tet'
}

export function normalizeTetGreeting(raw: unknown): string {
  if (typeof raw !== 'string') return DEFAULT_TET_GREETING
  const cleaned = raw.trim().slice(0, 120)
  return cleaned || DEFAULT_TET_GREETING
}
