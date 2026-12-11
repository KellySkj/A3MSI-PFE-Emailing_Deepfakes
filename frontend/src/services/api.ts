import axios from 'axios'

/**
 * Client HTTP vers le backend Express (port 3000 par défaut).
 * Définir VITE_API_URL dans frontend/.env pour changer l'URL.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000',
  headers: { 'Content-Type': 'application/json' },
})

/**
 * Tant que USE_MOCKS vaut true, les services renvoient les données fictives
 * de src/mocks. Passer VITE_USE_MOCKS=false une fois les routes backend prêtes.
 */
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'

/**
 * Domaines déjà branchés sur le backend, même quand USE_MOCKS vaut true.
 * Exemple dans frontend/.env.local : VITE_LIVE_DOMAINS=campaigns
 * Permet de relier la console au backend page par page.
 */
export type Domain = 'campaigns' | 'employees' | 'training' | 'reports' | 'settings' | 'scenarios'

const LIVE_DOMAINS = new Set(
  (import.meta.env.VITE_LIVE_DOMAINS ?? '')
    .split(',')
    .map((d: string) => d.trim())
    .filter(Boolean),
)

/** true si ce domaine doit utiliser les données fictives. */
export function isMocked(domain: Domain): boolean {
  return USE_MOCKS && !LIVE_DOMAINS.has(domain)
}

/** Libellé de l'en-tête indiquant d'où viennent les données (null : tout est réel). */
export const DATA_SOURCE_LABEL: string | null = !USE_MOCKS
  ? null
  : LIVE_DOMAINS.size > 0
    ? 'Données en partie réelles'
    : 'Données de démonstration'

/** Simule la latence réseau pour pouvoir tester les états de chargement. */
export function mock<T>(data: T, delay = 350): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), delay))
}
