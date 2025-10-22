import {  clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { getCookieFromRequest } from './cookies'
import type {ClassValue} from 'clsx';

export function cn(...inputs: Array<ClassValue>) {
  return twMerge(clsx(inputs))
}

// Theme utilities for server-side rendering
export type Theme = 'light' | 'dark'

export function getThemeFromRequest(request: Request): Theme {
  const themeCookie = getCookieFromRequest(request, 'theme')
  return themeCookie === 'dark' ? 'dark' : 'light'
}
