import { useCallback, useEffect, useState } from 'react'
import { useDb } from '@/store/db'

/**
 * Tiny data hook for the mock API. Keeps the previous data while refetching, and
 * refetches whenever the mock database changes (stand-in for React Query + websockets).
 */
export function useApi<T>(fn: () => Promise<T>, deps: unknown[]) {
  const version = useDb((s) => s.version)
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<Error | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let alive = true
    fn().then(
      (d) => alive && (setData(d), setError(null)),
      (e: Error) => alive && setError(e),
    )
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, version, tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { data, error, loading: data === undefined && !error, reload }
}
