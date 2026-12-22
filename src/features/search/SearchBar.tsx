import { CalendarDays, MapPin, Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useT } from '@/i18n'
import { RESORTS } from '@/mocks/shops'
import { addDays, cn, rentalDays } from '@/lib/utils'
import type { SearchFilters } from './useSearchFilters'

interface Props {
  filters: SearchFilters
  onChange: (patch: Partial<SearchFilters>) => void
}

/** Glass "where + when" bar, plus quick resort suggestions. */
export function SearchBar({ filters, onChange }: Props) {
  const t = useT()
  const [text, setText] = useState(filters.query)
  const committed = useRef(filters.query)

  // Follow outside changes (resort chip, "clear filters").
  useEffect(() => {
    if (filters.query !== committed.current) {
      committed.current = filters.query
      setText(filters.query)
    }
  }, [filters.query])

  // Debounce typing into the URL / API call.
  useEffect(() => {
    if (text.trim() === committed.current) return
    const timer = setTimeout(() => {
      committed.current = text.trim()
      onChange({ query: text })
    }, 300)
    return () => clearTimeout(timer)
  }, [text, onChange])

  const pickResort = (r: string) => {
    const next = filters.query === r ? '' : r
    committed.current = next
    setText(next)
    onChange({ query: next })
  }

  const days = rentalDays(filters.start, filters.end)

  return (
    <div className="space-y-3">
      <div className="glass-strong sheen flex flex-col gap-1 rounded-[26px] p-1.5 md:flex-row md:items-center md:rounded-full">
        <label className="flex min-w-0 flex-1 items-center gap-3 rounded-full px-4 py-2.5 transition-colors focus-within:bg-white/60 dark:focus-within:bg-white/[0.06]">
          <Search className="size-[18px] shrink-0 text-teal" />
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-medium tracking-wide text-muted uppercase">{t('Unde', 'Where')}</span>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t('Stațiune, oraș sau centru', 'Resort, town or shop')}
              aria-label={t('Caută stațiune, oraș sau centru de închirieri', 'Search resort, town or shop')}
              className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-muted/70"
            />
          </span>
          {text && (
            <button
              type="button"
              onClick={() => pickResort('')}
              aria-label={t('Șterge căutarea', 'Clear search')}
              className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full bg-black/5 text-muted transition hover:bg-black/10 dark:bg-white/10"
            >
              <X className="size-3.5" />
            </button>
          )}
        </label>

        <span className="mx-1 hidden h-8 w-px bg-line md:block" />
        <span className="mx-4 h-px bg-line md:hidden" />

        <div className="flex items-center gap-3 rounded-full px-4 py-2.5 transition-colors focus-within:bg-white/60 dark:focus-within:bg-white/[0.06]">
          <CalendarDays className="size-[18px] shrink-0 text-teal" />
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-medium tracking-wide text-muted uppercase">
              {t('Când', 'When')}
              {days > 0 && (
                <span className="normal-case">
                  {' '}
                  · {days} {days === 1 ? t('zi', 'day') : t(days >= 20 ? 'de zile' : 'zile', 'days')}
                </span>
              )}
            </span>
            <span className="flex items-center gap-1.5">
              <DateField
                label={t('Data de început', 'Start date')}
                value={filters.start}
                onChange={(start) =>
                  onChange({ start, ...(start && start > filters.end ? { end: addDays(start, 1) } : {}) })
                }
              />
              <span className="text-muted">→</span>
              <DateField
                label={t('Data de sfârșit', 'End date')}
                value={filters.end}
                min={filters.start}
                onChange={(end) => onChange({ end })}
              />
            </span>
          </span>
        </div>
      </div>

      <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        <span className="shrink-0 text-[13px] text-muted">{t('Stațiuni', 'Resorts')}</span>
        {RESORTS.map((r) => {
          const active = filters.query === r
          return (
            <button
              key={r}
              type="button"
              onClick={() => pickResort(r)}
              className={cn(
                'inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-all active:scale-95',
                active
                  ? 'bg-teal text-white shadow-[0_6px_16px_-6px_rgba(18,168,157,0.7)]'
                  : 'glass text-ink hover:text-teal',
              )}
            >
              <MapPin className="size-3.5" />
              {r}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function DateField({ label, value, min, onChange }: { label: string; value: string; min?: string; onChange: (v: string) => void }) {
  return (
    <input
      type="date"
      aria-label={label}
      value={value}
      min={min}
      onChange={(e) => onChange(e.target.value)}
      className="w-[8.6rem] cursor-pointer bg-transparent text-[15px] text-ink tabular-nums outline-none"
    />
  )
}
