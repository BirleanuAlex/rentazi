import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, MapPinOff } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getShop } from '@/api/shops'
import { Button } from '@/components/ui/Button'
import { GlassCard } from '@/components/ui/GlassCard'
import { EmptyState, Skeleton } from '@/components/ui/misc'
import { ReserveSheet } from '@/features/reservations/ReserveSheet'
import { Catalogue } from '@/features/shops/Catalogue'
import { FitCard } from '@/features/shops/FitCard'
import { SelectionSummary } from '@/features/shops/SelectionSummary'
import { ShopHero } from '@/features/shops/ShopHero'
import { count, dailyTotal, ITEMS, selectedItems, type Selection } from '@/features/shops/selection'
import { useT } from '@/i18n'
import { useApi } from '@/lib/useApi'
import { addDays, formatLei, formatRange, isoDate, rentalDays } from '@/lib/utils'
import { useSession } from '@/store/session'
import type { EquipmentItem } from '@/types'

const ISO = /^\d{4}-\d{2}-\d{2}$/

export function ShopDetail() {
  const { id = '' } = useParams()
  const t = useT()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const profile = useSession((s) => s.profile)
  const { data: shop, error } = useApi(() => getShop(id), [id])

  const today = isoDate(new Date())
  const qs = params.get('start')
  const qe = params.get('end')
  const start = qs && ISO.test(qs) ? qs : today
  const end = qe && ISO.test(qe) && qe >= start ? qe : addDays(start, 2)

  const [selection, setSelection] = useState<Selection>({})
  const [sheetOpen, setSheetOpen] = useState(false)

  const items = useMemo(() => (shop ? selectedItems(shop.equipment, selection) : []), [shop, selection])

  const toggle = useCallback((item: EquipmentItem, size: string) => {
    setSelection((s) => {
      if (item.id in s) {
        const { [item.id]: _removed, ...rest } = s
        return rest
      }
      return { ...s, [item.id]: size }
    })
  }, [])
  const setSize = useCallback((item: EquipmentItem, size: string) => {
    setSelection((s) => (item.id in s ? { ...s, [item.id]: size } : s))
  }, [])
  const remove = useCallback((eid: string) => {
    setSelection((s) => {
      const { [eid]: _removed, ...rest } = s
      return rest
    })
  }, [])
  const setDates = useCallback(
    (s: string, e: string) => {
      const next = new URLSearchParams(params)
      if (s) next.set('start', s)
      if (e) next.set('end', e)
      setParams(next, { replace: true })
    },
    [params, setParams],
  )
  const closeSheet = useCallback(() => setSheetOpen(false), [])

  if (error) {
    return (
      <>
        <BackLink />
        <GlassCard className="mt-4">
          <EmptyState
            icon={<MapPinOff className="size-6" />}
            title={t('Centrul de închiriere nu a fost găsit', 'Shop not found')}
            action={
              <Button variant="primary" onClick={() => navigate('/explore')}>
                {t('Vezi centrele de închiriere', 'Explore rental shops')}
              </Button>
            }
          >
            {t(
              'Acest centru de închiriere nu există sau nu mai este listat pe RentaZi.',
              "This rental shop doesn't exist or is no longer listed on RentaZi.",
            )}
          </EmptyState>
        </GlassCard>
      </>
    )
  }

  if (!shop) return <ShopDetailSkeleton />

  const days = rentalDays(start, end)
  const total = dailyTotal(items) * days

  return (
    <div className="pb-20 lg:pb-0">
      <BackLink />
      <div className="mt-4">
        <ShopHero shop={shop} />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-8">
          <section>
            <h2 className="text-xl font-semibold tracking-tight">{t('Despre', 'About')}</h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">{t.loc(shop.description)}</p>
          </section>
          <Catalogue
            equipment={shop.equipment}
            profile={profile}
            selection={selection}
            onToggle={toggle}
            onSize={setSize}
          />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <FitCard profile={profile} />
          <SelectionSummary
            items={items}
            start={start}
            end={end}
            onRemove={remove}
            onRequest={() => setSheetOpen(true)}
          />
        </aside>
      </div>

      {/* Mobile / tablet CTA bar, floating above the tab bar. */}
      <AnimatePresence>
        {items.length > 0 && !sheetOpen && (
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            className="glass-strong fixed inset-x-3 bottom-[88px] z-30 flex items-center gap-3 rounded-[24px] py-2.5 pr-2.5 pl-5 sm:bottom-5 sm:left-1/2 sm:w-[520px] sm:-translate-x-1/2 lg:hidden"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-muted">
                {count(t, items.length, ...ITEMS)} · {formatRange(start, end)}
              </p>
              <p className="text-lg font-semibold tracking-tight tabular-nums">{formatLei(total)}</p>
            </div>
            <Button variant="accent" onClick={() => setSheetOpen(true)}>
              {t('Trimite cererea', 'Send request')}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <ReserveSheet
        open={sheetOpen}
        onClose={closeSheet}
        shop={shop}
        items={items}
        start={start}
        end={end}
        onDatesChange={setDates}
        onSubmitted={() => setSelection({})}
      />
    </div>
  )
}

function BackLink() {
  const t = useT()
  return (
    <Link
      to="/explore"
      className="glass inline-flex h-9 items-center gap-1 rounded-full pr-4 pl-2.5 text-sm font-medium text-ink transition hover:bg-white/70 dark:hover:bg-white/10"
    >
      <ChevronLeft className="size-4" />
      {t('Explorează', 'Explore')}
    </Link>
  )
}

function ShopDetailSkeleton() {
  return (
    <div>
      <Skeleton className="h-9 w-28 rounded-full" />
      <Skeleton className="mt-4 h-[300px] rounded-[30px] sm:h-[360px]" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-full max-w-xl" />
          <Skeleton className="h-4 w-2/3 max-w-md" />
          <Skeleton className="mt-6 h-10 w-80 rounded-full" />
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-36 rounded-[24px]" />
          ))}
        </div>
        <div className="space-y-4">
          <Skeleton className="h-72 rounded-[26px]" />
          <Skeleton className="h-64 rounded-[26px]" />
        </div>
      </div>
    </div>
  )
}
