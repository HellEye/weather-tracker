import { createContext, useContext, useEffect, useState } from 'react'
import { getCookie, parseCookieHeader, setCookie } from '@/lib/cookies'
import {
  createClientOnlyFn,
  createIsomorphicFn,
  createServerFn,
  createServerOnlyFn,
} from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'

type Theme = 'light' | 'dark'

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

// Theme-specific constants
const THEME_COOKIE_NAME = 'theme'

export const getClientTheme = createClientOnlyFn((): Theme => {
  const cookieTheme = getCookie(THEME_COOKIE_NAME) as Theme | null
  if (cookieTheme === 'light' || cookieTheme === 'dark') {
    return cookieTheme
  }

  // Fallback to system preference if no cookie
  if (typeof window !== 'undefined') {
    const systemPrefersDark = window.matchMedia(
      '(prefers-color-scheme: dark)',
    ).matches
    return systemPrefersDark ? 'dark' : 'light'
  }

  return 'light'
})
export const getServerTheme = createIsomorphicFn()
  .client(getClientTheme)
  .server((): Theme | undefined => {
    const request = getRequest()
    const cookieHeader = request.headers.get('cookie') || ''
    const cookies = parseCookieHeader(cookieHeader)
    const themeCookie = cookies.theme
    return themeCookie as Theme | undefined
  })
export function ThemeProvider({
  children,
  value,
}: {
  children: React.ReactNode
  value?: 'light' | 'dark'
}) {
  const [theme, setTheme] = useState<Theme>(value ?? getClientTheme())

  const onThemeChange = (newTheme: Theme) => {
    setTheme(newTheme)
    setCookie(THEME_COOKIE_NAME, newTheme)
    const root = document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(newTheme)
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme: onThemeChange }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
