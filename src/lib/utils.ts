import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { getCookieFromRequest } from './cookies'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Theme utilities for server-side rendering
export type Theme = 'light' | 'dark'

export function getThemeFromRequest(request: Request): Theme {
  const themeCookie = getCookieFromRequest(request, 'theme')
  return themeCookie === 'dark' ? 'dark' : 'light'
}
