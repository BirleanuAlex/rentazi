import { AnimatePresence, motion } from 'framer-motion'
import { List, Map as MapIcon, Navigation, SearchX } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { listShops } from '@/api/shops'
import { Button } from '@/components/ui/Button'
import { Segmented } from '@/components/ui/Segmented'
import { EmptyState, PageHeader } from '@/components/ui/misc'
import { ShopMap } from '@/features/map/ShopMap'
import { Filters } from '@/features/search/Filters'
import { SearchBar } from '@/features/search/SearchBar'
import { ShopCard, ShopCardSkeleton } from '@/features/search/ShopCard'
import { PRICE_MAX, useSearchFilters } from '@/features/search/useSearchFilters'
import { useT } from '@/i18n'
import { useApi } from '@/lib/useApi'
import { cn } from '@/lib/utils'
import type { ShopSummary } from '@/types'

function useIsDesktop() {
  const query = '(min-width: 1024px)'
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return match
}

export function Explore() {
  const t = useT()
  const { filters, update, clear, activeCount } = useSearchFilters()
  const isDesktop = useIsDesktop()
  const [view, setView] = useState<'list' | 'map'>('list')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const cardRefs = useRef(new Map<string, HTMLDivElement>())

  const typesKey = filters.types.join(',')
  const depsKey = [filters.query, typesKey, filters.level, filters.maxPrice].join('|')
  const { data: shops, error, reload } = useApi(
    () =>
      listShops({
        query: filters.query,
        types: filters.types,
        level: filters.level,
        maxPrice: filters.maxPrice < PRICE_MAX ? filters.maxPrice : undefined,
      }),
    [depsKey],
  )

  // Know when results are stale so the list can dim while refetching.
  const [settledKey, setSettledKey] = useState<string | null>(null)
  useEffect(() => {
    if (shops) setSettledKey(depsKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shops])
  const refreshing = shops !== undefined && settledKey !== depsKey

  // Drop a selection that is no longer in the results.
  useEffect(() => {
    if (shops && selectedId && !shops.some((s) => s.id === selectedId)) setSelectedId(null)
  }, [shops, selectedId])

  const handleSelect = useCallback((id: string | null) => {
    setSelectedId(id)
    if (!id) return
    requestAnimationFrame(() =>
      cardRefs.current.get(id)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
    )
  }, [])

  const shopLink = (id: string) => {
    const p = new URLSearchParams({ start: filters.start, end: filters.end })
    return `/shops/${id}?${p.toString()}`
  }

  const setRef = (id: string) => (el: HTMLDivElement | null) => {
    if (el) cardRefs.current.set(id, el)
    else cardRefs.current.delete(id)
  }

  const loading = shops === undefined && !error
  const count = shops?.length ?? 0
  const selectedShop = shops?.find((s) => s.id === selectedId) ?? null

  const list = (
    <div className={cn('space-y-3 transition-opacity duration-300', refreshing && 'opacity-60')}>
      {loading ? (
        Array.from({ length: 4 }, (_, i) => <ShopCardSkeleton key={i} />)
      ) : error ? (
        <EmptyState
          icon={<SearchX className="size-6" />}
          title={t('Nu am putut încărca centrele', "Couldn't load shops")}
          action={
            <Button variant="secondary" size="sm" onClick={reload}>
              {t('Încearcă din nou', 'Try again')}
            </Button>
          }
        >
          {error.message}
        </EmptyState>
      ) : count === 0 ? (
        <EmptyState
          icon={<SearchX className="size-6" />}
          title={t('Niciun centru nu corespunde', 'No shops match')}
          action={
            <Button variant="secondary" size="sm" onClick={clear}>
              {t('Resetează filtrele', 'Clear filters')}
            </Button>
          }
        >
          {t(
            'Încearcă altă stațiune, mai puține tipuri de echipament sau un buget zilnic mai mare.',
            'Try another resort, fewer equipment types or a higher daily budget.',
          )}
        </EmptyState>
      ) : (
        <AnimatePresence mode="popLayout" initial={false}>
          {shops!.map((shop) => (
            <ShopCard
              key={shop.id}
              ref={setRef(shop.id)}
              shop={shop}
              to={shopLink(shop.id)}
              selected={shop.id === selectedId}
              hovered={shop.id === hoveredId}
              onHover={setHoveredId}
            />
          ))}
        </AnimatePresence>
      )}
    </div>
  )

  const map = (
    <ShopMap
      shops={shops ?? []}
      selectedId={selectedId}
      hoveredId={hoveredId}
      onSelect={handleSelect}
      onHover={setHoveredId}
      className="absolute inset-0"
    />
  )

  return (
    <div>
      <PageHeader eyebrow={t('Explorează', 'Explore')} title={t('Găsește-ți echipamentul.', 'Find your gear.')}>
        {t(
          'Compară centrele de închirieri din Poiana Brașov și Valea Prahovei și rezervă schiuri sau snowboard înainte să ajungi.',
          'Compare rental shops in Poiana Brașov and the Prahova Valley and reserve skis or a snowboard before you arrive.',
        )}
      </PageHeader>

      <div className="space-y-4">
        <SearchBar filters={filters} onChange={update} />
        <Filters filters={filters} onChange={update} onClear={clear} activeCount={activeCount} />
      </div>

      <div className="mt-6 mb-3 flex items-center justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 text-sm text-muted">
          <Navigation className="size-3.5 shrink-0 text-teal" />
          <span className="truncate">
            <motion.span key={loading ? 'l' : count} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-semibold text-ink">
              {loading ? '—' : count}{' '}
              {count === 1 ? t('centru', 'shop') : t(count >= 20 ? 'de centre' : 'centre', 'shops')}
            </motion.span>{' '}
            {t('lângă Brașov · după distanță', 'near Brașov · sorted by distance')}
          </span>
        </p>
        {!isDesktop && (
          <Segmented
            size="sm"
            value={view}
            onChange={setView}
            options={[
              { value: 'list', label: <><List className="size-3.5" />{t('Listă', 'List')}</> },
              { value: 'map', label: <><MapIcon className="size-3.5" />{t('Hartă', 'Map')}</> },
            ]}
          />
        )}
      </div>

      {isDesktop ? (
        <div className="grid h-[calc(100vh-8rem)] min-h-[520px] grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-4">
          <div className="no-scrollbar -m-2 overflow-y-auto p-2 pb-6">{list}</div>
          <div className="glass sheen sticky top-24 h-full overflow-hidden rounded-[30px] p-1.5">
            <div className="relative h-full overflow-hidden rounded-[24px]">{map}</div>
          </div>
        </div>
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          {view === 'list' ? (
            <motion.div key="list" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }}>
              {list}
            </motion.div>
          ) : (
            <motion.div
              key="map"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.2 }}
              className="glass sheen relative h-[calc(100svh-17rem)] min-h-[420px] overflow-hidden rounded-[28px] p-1.5"
            >
              <div className="relative h-full overflow-hidden rounded-[22px]">
                {map}
                <AnimatePresence>
                  {selectedShop && <MapPeek key={selectedShop.id} shop={selectedShop} to={shopLink(selectedShop.id)} />}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  )
}

/** Mobile: the selected marker's shop floats over the bottom of the map. */
function MapPeek({ shop, to }: { shop: ShopSummary; to: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ type: 'spring', stiffness: 400, damping: 34 }}
      className="absolute inset-x-2 bottom-2 z-10"
    >
      <ShopCard shop={shop} to={to} selected strong />
    </motion.div>
  )
}
