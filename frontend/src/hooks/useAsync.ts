import { useCallback, useEffect, useState } from 'react'

/**
 * Charge une donnée asynchrone et expose { data, loading, error, reload }.
 * Usage : const { data, loading } = useAsync(getCampaigns)
 * `fn` doit être une fonction stable (fonction de service importée).
 */
export function useAsync<T>(fn: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let cancelled = false
    fn()
      .then((result) => {
        if (!cancelled) setData(result)
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Erreur inconnue')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [fn, version])

  const reload = useCallback(() => {
    setLoading(true)
    setError(null)
    setVersion((v) => v + 1)
  }, [])

  return { data, loading, error, reload }
}
