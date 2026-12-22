import { Link } from 'react-router-dom'
import { CalendarDays, ChevronRight, Clock, Loader } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Badge } from '@/components/ui/Badge'
import { ShopArt } from '@/components/ShopArt'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { STATUS_LABEL, STATUS_TONE } from '@/lib/labels'
import { formatLei, formatRange, rentalDays } from '@/lib/utils'
import type { Reservation } from '@/types'
import { useT, type T } from '@/i18n'
import { MyStatusTracker } from './MyStatusTracker'

const daysLabel = (n: number, t: T) => {
  if (t.lang === 'en') return `${n} ${n === 1 ? 'day' : 'days'}`
  if (n === 1) return '1 zi'
  const r = n % 100
  return r === 0 || r >= 20 ? `${n} de zile` : `${n} zile`
}

export function MyReservationCard({ r, hue, index = 0 }: { r: Reservation; hue?: number; index?: number }) {
  const t = useT()
  const days = rentalDays(r.startDate, r.endDate)
  return (
    <GlassCard
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30, delay: index * 0.04 }}
      className="overflow-hidden p-4 sm:p-5"
    >
      <div className="flex gap-4">
        <Link to={`/shops/${r.shopId}`} className="shrink-0">
          {hue !== undefined ? (
            <ShopArt hue={hue} seed={r.shopId} className="size-16 rounded-2xl sm:size-20" />
          ) : (
            <span className="grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-teal to-sky text-2xl font-semibold text-white sm:size-20">
              {r.shopName.charAt(0)}
            </span>
          )}
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <Link
              to={`/shops/${r.shopId}`}
              className="group inline-flex min-w-0 items-center gap-1 text-[17px] font-semibold tracking-tight hover:text-teal"
            >
              <span className="truncate">{r.shopName}</span>
              <ChevronRight className="size-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-teal" />
            </Link>
            <Badge tone={STATUS_TONE[r.status]} dot>
              {t.loc(STATUS_LABEL[r.status])}
            </Badge>
          </div>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              {formatRange(r.startDate, r.endDate)} · {daysLabel(days, t)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" />
              {t('Ridicare la', 'Pickup')} {r.pickupTime}
            </span>
          </div>
        </div>
      </div>

      <ul className="mt-4 divide-y divide-line rounded-2xl bg-black/[0.025] px-3.5 dark:bg-white/[0.03]">
        {r.items.map((it, i) => (
          <li key={it.equipmentId + i} className="flex items-center gap-3 py-2.5 text-sm">
            <EquipmentIcon type={it.type} className="size-4 shrink-0 text-muted" />
            <span className="min-w-0 flex-1 truncate">{it.name}</span>
            <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-xs font-medium tabular-nums dark:bg-white/[0.08]">
              {it.size}
            </span>
            <span className="hidden w-20 text-right text-muted tabular-nums sm:block">{formatLei(it.pricePerDay)}/{t('zi', 'day')}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4">
        <MyStatusTracker status={r.status} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3.5">
        {r.status === 'pending' ? (
          <span className="inline-flex items-center gap-2 text-[13px] text-sunset-600 dark:text-sunset">
            <Loader className="size-3.5 animate-[spin_2.4s_linear_infinite]" />
            <span className="animate-pulse">{t('Se așteaptă confirmarea centrului', 'Waiting for the shop to confirm')}</span>
          </span>
        ) : r.status === 'accepted' ? (
          <span className="text-[13px] text-teal-600 dark:text-teal">{t(`Confirmată. Echipamentul va fi pregătit la ora ${r.pickupTime}.`, `Confirmed. Your gear will be ready at ${r.pickupTime}.`)}</span>
        ) : (
          <span className="text-[13px] text-muted">{t('Ref.', 'Ref.')} {r.id.toUpperCase()}</span>
        )}
        <span className="text-right">
          <span className="block text-[11px] text-muted">{t('Total', 'Total')}</span>
          <span className="text-lg font-semibold tracking-tight tabular-nums">{formatLei(r.total)}</span>
        </span>
      </div>
    </GlassCard>
  )
}

export function MyReservationSkeleton() {
  return (
    <div className="glass rounded-[26px] p-5">
      <div className="flex gap-4">
        <div className="size-16 animate-pulse rounded-2xl bg-black/[0.06] sm:size-20 dark:bg-white/[0.06]" />
        <div className="flex-1 space-y-2.5 pt-1">
          <div className="h-5 w-1/2 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/[0.06]" />
          <div className="h-4 w-1/3 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/[0.06]" />
        </div>
      </div>
      <div className="mt-4 h-24 animate-pulse rounded-2xl bg-black/[0.05] dark:bg-white/[0.05]" />
    </div>
  )
}
