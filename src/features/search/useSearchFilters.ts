import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { addDays, isoDate } from '@/lib/utils'
import type { EquipmentType, SkillLevel } from '@/types'

export const PRICE_MIN = 40
export const PRICE_MAX = 100
export const ALL_TYPES: EquipmentType[] = ['skis', 'snowboard', 'boots', 'helmet']

export interface SearchFilters {
  query: string
  start: string
  end: string
  types: EquipmentType[]
  level: SkillLevel | 'any'
  /** PRICE_MAX means "no limit". */
  maxPrice: number
}

/** Next Saturday (never today) → Sunday: the classic weekend trip. */
export function defaultDates() {
  const today = new Date()
  const toSat = ((6 - today.getDay() + 7) % 7) || 7
  const start = addDays(isoDate(today), toSat)
  return { start, end: addDays(start, 1) }
}

const LEVELS = ['any', 'beginner', 'intermediate', 'advanced'] as const

/** All search filters live in the URL so results are shareable and survive back-navigation. */
export function useSearchFilters() {
  const [params, setParams] = useSearchParams()

  const filters = useMemo<SearchFilters>(() => {
    const d = defaultDates()
    const level = params.get('level')
    const max = Number(params.get('max'))
    return {
      query: params.get('q') ?? '',
      start: params.get('start') || d.start,
      end: params.get('end') || d.end,
      types: (params.get('types') ?? '')
        .split(',')
        .filter((t): t is EquipmentType => (ALL_TYPES as string[]).includes(t)),
      level: (LEVELS as readonly string[]).includes(level ?? '') ? (level as SearchFilters['level']) : 'any',
      maxPrice: max >= PRICE_MIN && max < PRICE_MAX ? max : PRICE_MAX,
    }
  }, [params])

  const update = useCallback(
    (patch: Partial<SearchFilters>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          const set = (k: string, v: string | null) => (v ? next.set(k, v) : next.delete(k))
          if ('query' in patch) set('q', patch.query?.trim() || null)
          if ('start' in patch) set('start', patch.start || null)
          if ('end' in patch) set('end', patch.end || null)
          if ('types' in patch) set('types', patch.types?.length ? patch.types.join(',') : null)
          if ('level' in patch) set('level', patch.level && patch.level !== 'any' ? patch.level : null)
          if ('maxPrice' in patch)
            set('max', patch.maxPrice && patch.maxPrice < PRICE_MAX ? String(patch.maxPrice) : null)
          return next
        },
        { replace: true },
      )
    },
    [setParams],
  )

  const clear = useCallback(() => {
    setParams(
      (prev) => {
        const next = new URLSearchParams()
        // Keep the trip dates; they are not really a "filter".
        for (const k of ['start', 'end']) {
          const v = prev.get(k)
          if (v) next.set(k, v)
        }
        return next
      },
      { replace: true },
    )
  }, [setParams])

  const activeCount =
    (filters.query ? 1 : 0) +
    filters.types.length +
    (filters.level !== 'any' ? 1 : 0) +
    (filters.maxPrice < PRICE_MAX ? 1 : 0)

  return { filters, update, clear, activeCount }
}
