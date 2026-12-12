'use client'

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  DEFAULT_TET_GREETING,
  DEFAULT_THEME_MODE,
  EFFECTS_STORAGE_KEY,
  normalizeTetGreeting,
  normalizeThemeMode,
  PublicThemeConfig,
  THEME_STORAGE_KEY,
  ThemeMode,
} from '@/utils/themeConfig'
import { TetGlobalEffects } from '@/components/tet/TetGlobalEffects'

interface ThemeContextValue {
  theme: ThemeMode
  isTet: boolean
  greeting: string
  effectsEnabled: boolean
  toggleEffects: () => void
  applyThemeLocally: (next: Partial<PublicThemeConfig>) => void
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: DEFAULT_THEME_MODE,
  isTet: DEFAULT_THEME_MODE === 'tet',
  greeting: DEFAULT_TET_GREETING,
  effectsEnabled: true,
  toggleEffects: () => {},
  applyThemeLocally: () => {},
})

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(DEFAULT_THEME_MODE)
  const [greeting, setGreeting] = useState<string>(DEFAULT_TET_GREETING)
  const [effectsEnabled, setEffectsEnabled] = useState<boolean>(true)

  const syncDomTheme = useCallback((mode: ThemeMode) => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = mode
    }
  }, [])

  // Đọc cache nhanh từ localStorage trước, sau đó đồng bộ ngầm từ /api/public/theme (có Vercel CDN Cache)
  useEffect(() => {
    try {
      const cachedRaw = localStorage.getItem(THEME_STORAGE_KEY)
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw) as Partial<PublicThemeConfig>
        const nextMode = normalizeThemeMode(parsed.theme)
        const nextGreeting = normalizeTetGreeting(parsed.greeting)
        setTheme(nextMode)
        setGreeting(nextGreeting)
        syncDomTheme(nextMode)
      } else {
        syncDomTheme(DEFAULT_THEME_MODE)
      }

      const cachedEffects = localStorage.getItem(EFFECTS_STORAGE_KEY)
      if (cachedEffects === 'off') {
        setEffectsEnabled(false)
      }
    } catch {
      syncDomTheme(DEFAULT_THEME_MODE)
    }

    let cancelled = false
    fetch('/api/public/theme', { method: 'GET' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Partial<PublicThemeConfig> | null) => {
        if (cancelled || !data) return
        const nextMode = normalizeThemeMode(data.theme)
        const nextGreeting = normalizeTetGreeting(data.greeting)
        setTheme(nextMode)
        setGreeting(nextGreeting)
        syncDomTheme(nextMode)
        try {
          localStorage.setItem(
            THEME_STORAGE_KEY,
            JSON.stringify({ theme: nextMode, greeting: nextGreeting })
          )
        } catch {
          // Bỏ qua nếu trình duyệt chặn storage
        }
      })
      .catch(() => {
        // Giữ nguyên cấu hình hiện tại nếu mạng chập chờn
      })

    return () => {
      cancelled = true
    }
  }, [syncDomTheme])

  const applyThemeLocally = useCallback(
    (next: Partial<PublicThemeConfig>) => {
      const nextMode = next.theme ? normalizeThemeMode(next.theme) : theme
      const nextGreeting =
        typeof next.greeting === 'string' ? normalizeTetGreeting(next.greeting) : greeting
      setTheme(nextMode)
      setGreeting(nextGreeting)
      syncDomTheme(nextMode)
      try {
        localStorage.setItem(
          THEME_STORAGE_KEY,
          JSON.stringify({ theme: nextMode, greeting: nextGreeting })
        )
      } catch {
        // Bỏ qua
      }
    },
    [greeting, syncDomTheme, theme]
  )

  const toggleEffects = useCallback(() => {
    setEffectsEnabled((prev) => {
      const next = !prev
      try {
        localStorage.setItem(EFFECTS_STORAGE_KEY, next ? 'on' : 'off')
      } catch {
        // Bỏ qua
      }
      return next
    })
  }, [])

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isTet: theme === 'tet',
        greeting,
        effectsEnabled,
        toggleEffects,
        applyThemeLocally,
      }}
    >
      {children}
      <TetGlobalEffects />
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  return useContext(ThemeContext)
}
