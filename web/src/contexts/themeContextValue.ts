import { createContext } from 'react'
import type { AppTheme } from '../types/content'

export interface ThemeContextValue {
  theme: AppTheme
  toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
