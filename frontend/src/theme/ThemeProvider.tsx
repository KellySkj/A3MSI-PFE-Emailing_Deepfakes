import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

import {
  applyAppearance,
  chartPalettes,
  loadAppearance,
  saveAppearance,
  type Appearance,
  type ChartPalette,
} from '../lib/appearance'

interface ThemeContextValue {
  appearance: Appearance
  setAppearance: (patch: Partial<Appearance>) => void
  resolvedMode: 'light' | 'dark'
  chart: ChartPalette
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [appearance, setState] = useState<Appearance>(loadAppearance)
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  )

  // Suit les changements du thème système (utile en mode « Système »)
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    applyAppearance(appearance)
    saveAppearance(appearance)
  }, [appearance, systemDark])

  const setAppearance = useCallback(
    (patch: Partial<Appearance>) => setState((a) => ({ ...a, ...patch })),
    [],
  )

  const resolvedMode = appearance.mode === 'system' ? (systemDark ? 'dark' : 'light') : appearance.mode

  return (
    <ThemeContext.Provider
      value={{ appearance, setAppearance, resolvedMode, chart: chartPalettes[resolvedMode] }}
    >
      {children}
    </ThemeContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme doit être utilisé dans <ThemeProvider>')
  return ctx
}
