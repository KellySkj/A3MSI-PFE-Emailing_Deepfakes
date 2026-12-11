import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Charge une donnée asynchrone et expose { data, loading, error, reload }.
 * Usage : const { data, loading } = useAsync(getCampaigns)
 * `fn` doit être une fonction stable (fonction de service importée).
 *
 * Option `refreshMs` : recharge les données en arrière-plan à intervalle régulier
 * et au retour sur l'onglet, sans réafficher le squelette de chargement.
 */
export function useAsync<T>(fn: () => Promise<T>, options: { refreshMs?: number } = {}) {
  const { refreshMs } = options
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)
  // Évite d'afficher une erreur si un rafraîchissement en arrière-plan échoue
  const hasData = useRef(false)

  useEffect(() => {
    let cancelled = false
    fn()
      .then((result) => {
        if (cancelled) return
        hasData.current = true
        setData(result)
        setError(null)
      })
      .catch((e: unknown) => {
        if (cancelled) return
        if (hasData.current) console.warn('Rafraîchissement impossible :', e)
        else setError(e instanceof Error ? e.message : 'Erreur inconnue')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [fn, version])

  // Rafraîchissement silencieux : intervalle + retour sur l'onglet
  useEffect(() => {
    if (!refreshMs) return
    const refresh = () => {
      if (document.visibilityState === 'visible') setVersion((v) => v + 1)
    }
    const timer = window.setInterval(refresh, refreshMs)
    window.addEventListener('focus', refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [refreshMs])

  const reload = useCallback(() => {
    setLoading(true)
    setError(null)
    setVersion((v) => v + 1)
  }, [])

  return { data, loading, error, reload }
}
