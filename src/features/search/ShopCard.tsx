import { motion } from 'framer-motion'
import { GraduationCap, MapPin } from 'lucide-react'
import type { Ref } from 'react'
import { Link } from 'react-router-dom'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { ShopArt } from '@/components/ShopArt'
import { Badge } from '@/components/ui/Badge'
import { useT } from '@/i18n'
import { TYPE_LABEL } from '@/lib/labels'
import { cn, formatLei } from '@/lib/utils'
import type { ShopSummary } from '@/types'

interface Props {
  shop: ShopSummary
  to: string
  selected?: boolean
  hovered?: boolean
  onHover?: (id: string | null) => void
  ref?: Ref<HTMLDivElement>
  /** More opaque glass, for cards floating over the map. */
  strong?: boolean
  className?: string
}

export function ShopCard({ shop, to, selected, hovered, onHover, ref, strong, className }: Props) {
  const t = useT()
  // The school badge already says it; don't repeat it as a tag.
  const tags = shop.tags.filter((tag) => !(shop.school && tag.en === 'Ski school')).slice(0, 2)
  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
      onMouseEnter={() => onHover?.(shop.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cn('scroll-my-3 rounded-[24px]', className)}
    >
      <Link
        to={to}
        aria-label={`${shop.name}, ${shop.resort}`}
        className={cn(
          strong ? 'glass-strong' : 'glass',
          'sheen group flex gap-4 rounded-[24px] p-3 transition-[box-shadow,transform] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5 hover:shadow-xl focus-visible:ring-4 focus-visible:ring-teal/30 focus-visible:outline-none',
          selected && 'ring-2 ring-teal shadow-[0_16px_40px_-16px_rgba(18,168,157,0.55)]',
          !selected && hovered && 'ring-1 ring-teal/40',
        )}
      >
        <div className="relative w-28 shrink-0 overflow-hidden rounded-[18px] sm:w-36">
          <ShopArt
            hue={shop.hue}
            seed={shop.id}
            className="h-full min-h-28 w-full transition-transform duration-500 group-hover:scale-105"
          />
          <span className="glass-strong absolute bottom-2 left-2 inline-flex h-6 items-center gap-1 rounded-full px-2 text-[11px] font-semibold">
            <MapPin className="size-3 text-teal" />
            {shop.distanceKm.toLocaleString(t.locale, { maximumFractionDigits: shop.distanceKm < 10 ? 1 : 0 })} km
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col py-0.5 pr-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-[16px] font-semibold tracking-tight">{shop.name}</h3>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
                <Badge tone="teal">{shop.resort}</Badge>
                {shop.school && (
                  <Badge tone="sunset">
                    <GraduationCap className="size-3" />
                    {t('Școală de schi', 'Ski school')}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span key={tag.en} className="rounded-full bg-black/[0.04] px-2 py-0.5 text-[11px] font-medium text-muted dark:bg-white/[0.06]">
                {t.loc(tag)}
              </span>
            ))}
          </div>

          <div className="mt-auto flex items-end justify-between gap-2 pt-3">
            <div className="flex -space-x-1">
              {shop.types.map((type) => (
                <span
                  key={type}
                  title={t.loc(TYPE_LABEL[type])}
                  className="grid size-7 place-items-center rounded-full border border-line bg-white/80 text-ink/80 dark:bg-white/10"
                >
                  <EquipmentIcon type={type} className="size-3.5" />
                </span>
              ))}
            </div>
            <div className="text-right leading-tight">
              <span className="block text-[11px] text-muted">{t('de la', 'from')}</span>
              <span className="text-[15px] font-semibold tracking-tight">
                {formatLei(shop.priceFrom)}
                <span className="text-xs font-normal text-muted">/{t('zi', 'day')}</span>
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}

export function ShopCardSkeleton() {
  return (
    <div className="glass flex gap-4 rounded-[24px] p-3">
      <div className="h-28 w-28 shrink-0 animate-pulse rounded-[18px] bg-black/[0.06] sm:w-36 dark:bg-white/[0.06]" />
      <div className="flex flex-1 flex-col gap-2 py-1">
        <div className="h-4 w-2/3 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/[0.06]" />
        <div className="h-3 w-1/2 animate-pulse rounded-full bg-black/[0.06] dark:bg-white/[0.06]" />
        <div className="mt-auto h-6 w-full animate-pulse rounded-full bg-black/[0.05] dark:bg-white/[0.05]" />
      </div>
    </div>
  )
}
