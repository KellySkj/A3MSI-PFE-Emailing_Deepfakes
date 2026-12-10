export type ThemeMode = 'light' | 'dark' | 'system'
export type FontStyle = 'elegant' | 'modern'
export type AccentId = 'bordeaux' | 'terracotta' | 'sapin' | 'prune' | 'encre' | 'graphite'

export interface Appearance {
  mode: ThemeMode
  accent: AccentId
  font: FontStyle
}

export const DEFAULT_APPEARANCE: Appearance = { mode: 'light', accent: 'bordeaux', font: 'elegant' }

/** Nuance « 600 » de chaque accent, pour les pastilles de sélection. */
export const accents: { id: AccentId; label: string; swatch: string }[] = [
  { id: 'bordeaux', label: 'Bordeaux', swatch: '#a33b41' },
  { id: 'terracotta', label: 'Terracotta', swatch: '#b04e2d' },
  { id: 'sapin', label: 'Sapin', swatch: '#3a684f' },
  { id: 'prune', label: 'Prune', swatch: '#8a4a74' },
  { id: 'encre', label: 'Encre', swatch: '#435c7e' },
  { id: 'graphite', label: 'Graphite', swatch: '#5f5c56' },
]

const STORAGE_KEY = 'cyberaware-appearance'

export function loadAppearance(): Appearance {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...DEFAULT_APPEARANCE, ...JSON.parse(raw) } : DEFAULT_APPEARANCE
  } catch {
    return DEFAULT_APPEARANCE
  }
}

export function saveAppearance(appearance: Appearance) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appearance))
}

export function systemPrefersDark() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function resolveMode(mode: ThemeMode): 'light' | 'dark' {
  return mode === 'system' ? (systemPrefersDark() ? 'dark' : 'light') : mode
}

/** Applique l'apparence sur <html> (classe .dark + attributs data-accent / data-font). */
export function applyAppearance(appearance: Appearance) {
  const root = document.documentElement
  root.classList.toggle('dark', resolveMode(appearance.mode) === 'dark')
  root.dataset.accent = appearance.accent
  root.dataset.font = appearance.font
}

/**
 * Couleurs des graphiques (Recharts n'accepte pas les variables CSS dans ses attributs SVG).
 * Séries validées daltonisme sur chaque fond : rouge = clics (risque), pétrole = signalements.
 * Elles ne dépendent pas de l'accent pour garder un sens constant.
 */
export const chartPalettes = {
  light: { clicks: '#b8474d', reports: '#00889e', grid: '#e7e5e4', axis: '#a8a29e', cursor: '#d6d3d1', cursorFill: '#f5f5f4' },
  dark: { clicks: '#d0646a', reports: '#1ba3b8', grid: '#3a3532', axis: '#78716c', cursor: '#4a4542', cursorFill: '#2c2826' },
}

export type ChartPalette = (typeof chartPalettes)['light']
