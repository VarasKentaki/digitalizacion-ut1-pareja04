import { useCallback, useEffect, useMemo, useState } from 'react'
import type { PropsWithChildren } from 'react'
import type { AppTheme } from '../types/content'
import { ThemeContext } from './themeContextValue'

const storageKey = 'queseria-theme'

function readTheme(): AppTheme {
  try {
    const savedTheme = sessionStorage.getItem(storageKey)
    if (savedTheme === 'dracula' || savedTheme === 'queseria') return savedTheme
  } catch {
    return 'queseria'
  }
  return 'queseria'
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const [theme, setTheme] = useState<AppTheme>(readTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      sessionStorage.setItem(storageKey, theme)
    } catch {
      // The selected theme remains active until the app is closed.
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'queseria' ? 'dracula' : 'queseria'))
  }, [])

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
