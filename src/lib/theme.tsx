import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

export type Edition = 'Global' | 'Americas' | 'Europe' | 'Asia-Pacific'

interface ThemeState {
  night: boolean
  toggleNight: () => void
  edition: Edition
  setEdition: (e: Edition) => void
}

const ThemeCtx = createContext<ThemeState>({
  night: false,
  toggleNight: () => {},
  edition: 'Global',
  setEdition: () => {},
})

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [night, setNight] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    const stored = localStorage.getItem('ays-theme')
    if (stored) return stored === 'night'
    // default edition is Day (bright) regardless of OS preference
    return false
  })
  const [edition, setEditionState] = useState<Edition>(() => {
    return (localStorage.getItem('ays-edition') as Edition) || 'Global'
  })

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('night', night)
    root.classList.toggle('dark', night)
    localStorage.setItem('ays-theme', night ? 'night' : 'day')
  }, [night])

  const toggleNight = useCallback(() => setNight((n) => !n), [])
  const setEdition = useCallback((e: Edition) => {
    setEditionState(e)
    localStorage.setItem('ays-edition', e)
  }, [])

  return <ThemeCtx.Provider value={{ night, toggleNight, edition, setEdition }}>{children}</ThemeCtx.Provider>
}

export const useTheme = () => useContext(ThemeCtx)
