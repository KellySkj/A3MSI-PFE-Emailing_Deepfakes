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

/** Simule la latence réseau pour pouvoir tester les états de chargement. */
export function mock<T>(data: T, delay = 350): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), delay))
}
