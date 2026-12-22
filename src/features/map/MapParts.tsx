import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowUpRight, ExternalLink, GraduationCap, MapPin, X } from 'lucide-react'
import type { ShopSummary } from '@/types'
import { useT } from '@/i18n'
import { cn, formatLei } from '@/lib/utils'

const SPRING = { type: 'spring', stiffness: 520, damping: 30 } as const

/** Price pill used as the map marker. Anchored at the tip of its little tail. */
export function ShopPill({
  shop,
  active,
  onClick,
  onHover,
}: {
  shop: Pick<ShopSummary, 'id' | 'name' | 'priceFrom'>
  active: boolean
  onClick?: () => void
  onHover?: (hovering: boolean) => void
}) {
  const t = useT()
  return (
    <motion.button
      type="button"
      aria-label={t(
        `${shop.name}, de la ${formatLei(shop.priceFrom)} pe zi`,
        `${shop.name}, from ${formatLei(shop.priceFrom)} per day`,
      )}
      onClick={(e) => {
        e.stopPropagation()
        onClick?.()
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerEnter={() => onHover?.(true)}
      onPointerLeave={() => onHover?.(false)}
      onFocus={() => onHover?.(true)}
      onBlur={() => onHover?.(false)}
      initial={{ opacity: 0, scale: 0.6, y: 6 }}
      animate={{ opacity: 1, scale: active ? 1.14 : 1, y: 0 }}
      transition={SPRING}
      style={{ transformOrigin: '50% 100%' }}
      className="group relative flex cursor-pointer flex-col items-center outline-none"
    >
      <span
        className={cn(
          'flex h-8 items-center gap-1 rounded-full px-3 text-[13px] font-semibold tracking-tight whitespace-nowrap text-white ring-1 transition-[background,box-shadow] duration-200',
          active
            ? 'bg-gradient-to-b from-[#ff9a3c] to-sunset-600 shadow-[0_10px_24px_-8px_rgba(247,131,31,0.85),inset_0_1px_0_rgba(255,255,255,0.45)] ring-white/50'
            : 'bg-gradient-to-b from-[#19b8ac] to-teal-600 shadow-[0_8px_18px_-8px_rgba(14,143,134,0.8),inset_0_1px_0_rgba(255,255,255,0.35)] ring-white/40 group-focus-visible:ring-2 group-focus-visible:ring-sky',
        )}
      >
        <span className="text-[11px] font-medium text-white/75">{t('de la', 'from')}</span>
        {formatLei(shop.priceFrom)}
      </span>
      <span
        className={cn(
          '-mt-[5px] size-2.5 rotate-45 rounded-[2px] transition-colors duration-200',
          active ? 'bg-sunset-600' : 'bg-teal-600',
        )}
      />
    </motion.button>
  )
}

/** Several shops too close to tell apart at the current zoom. */
export function ClusterPill({
  count,
  priceFrom,
  active,
  onClick,
}: {
  count: number
  priceFrom: number
  active: boolean
  onClick: () => void
}) {
  const t = useT()
  return (
    <motion.button
      type="button"
      aria-label={t(
        `${count} centre, de la ${formatLei(priceFrom)}. Apropie harta`,
        `${count} shops, from ${formatLei(priceFrom)}. Zoom in`,
      )}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      onPointerDown={(e) => e.stopPropagation()}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: active ? 1.12 : 1 }}
      transition={SPRING}
      style={{ transformOrigin: '50% 100%' }}
      className="group relative flex cursor-pointer flex-col items-center outline-none"
    >
      <span
        className={cn(
          'flex h-8 items-center gap-1.5 rounded-full py-1 pr-3 pl-1 text-[13px] font-semibold tracking-tight whitespace-nowrap ring-1 transition-colors duration-200',
          active
            ? 'bg-gradient-to-b from-[#ff9a3c] to-sunset-600 text-white shadow-[0_10px_24px_-8px_rgba(247,131,31,0.85)] ring-white/50'
            : 'glass-strong text-ink ring-transparent',
        )}
      >
        <span
          className={cn(
            'grid size-6 place-items-center rounded-full text-[12px] font-bold text-white',
            active ? 'bg-white/25' : 'bg-gradient-to-b from-[#19b8ac] to-teal-600',
          )}
        >
          {count}
        </span>
        <span className={cn('text-[11px] font-medium', active ? 'text-white/80' : 'text-muted')}>
          {t('de la', 'from')}
        </span>
        {formatLei(priceFrom)}
      </span>
      <span
        className={cn(
          '-mt-[5px] size-2.5 rotate-45 rounded-[2px]',
          active ? 'bg-sunset-600' : 'bg-[var(--glass-strong)]',
        )}
      />
    </motion.button>
  )
}

/** Small glass card shown above the selected shop. */
export function ShopInfoCard({ shop, onClose }: { shop: ShopSummary; onClose: () => void }) {
  const t = useT()
  const km = shop.distanceKm.toLocaleString(t.locale, { maximumFractionDigits: shop.distanceKm < 10 ? 1 : 0 })
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
      style={{ transformOrigin: '50% 100%' }}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      className="glass-strong sheen w-[17rem] cursor-default rounded-[20px] p-3 text-left text-ink"
    >
      <div className="flex items-start gap-3">
        <div
          aria-hidden
          className="relative size-12 shrink-0 overflow-hidden rounded-[14px]"
          style={{
            background: `linear-gradient(140deg, hsl(${shop.hue} 70% 62%), hsl(${(shop.hue + 35) % 360} 72% 42%))`,
          }}
        >
          <svg viewBox="0 0 48 48" className="absolute inset-0 size-full">
            <path d="M0 40 L14 22 L22 30 L32 16 L48 36 L48 48 L0 48Z" fill="rgba(255,255,255,0.35)" />
            <path d="M28 21 L32 16 L36 21 L33 20 L31 22Z" fill="white" opacity="0.9" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] leading-tight font-semibold tracking-tight">{shop.name}</p>
          <p className="mt-0.5 flex items-center gap-1 truncate text-[12px] text-muted">
            <MapPin className="size-3 shrink-0" />
            {shop.resort} · {km} km
          </p>
          <p className="mt-1 text-[12px]">
            <span className="font-semibold">{formatLei(shop.priceFrom)}</span>
            <span className="text-muted"> / {t('zi', 'day')}</span>
            {shop.school && (
              <span className="ml-1.5 inline-flex items-center gap-1 font-medium text-sunset-600 dark:text-sunset">
                <GraduationCap className="size-3" />
                {t('Școală de schi', 'Ski school')}
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          aria-label={t('Închide', 'Close')}
          onClick={onClose}
          className="-mt-1 -mr-1 grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors hover:bg-black/5 hover:text-ink dark:hover:bg-white/10"
        >
          <X className="size-3.5" />
        </button>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
        <a
          href={shop.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          title={t('Deschide în Google Maps', 'Open in Google Maps')}
          aria-label={t(`Deschide ${shop.name} în Google Maps`, `Open ${shop.name} in Google Maps`)}
          className="inline-flex h-8 min-w-0 items-center gap-1 rounded-full px-2.5 text-[12px] font-medium text-ink/80 ring-1 ring-line transition hover:bg-black/5 hover:text-ink dark:hover:bg-white/10"
        >
          <ExternalLink className="size-3.5 shrink-0" />
          <span className="truncate">Google Maps</span>
        </a>
        <Link
          to={`/shops/${shop.id}`}
          className="inline-flex h-8 items-center gap-1 rounded-full bg-gradient-to-b from-[#19b8ac] to-teal-600 px-3 text-[12px] font-medium text-white shadow-[0_6px_14px_-6px_rgba(18,168,157,0.8),inset_0_1px_0_rgba(255,255,255,0.35)] transition hover:brightness-105"
        >
          {t('Vezi centrul', 'View shop')}
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
    </motion.div>
  )
}

/** Pulsing "you are here" dot. Centred on its anchor. */
export function UserDot({ label }: { label?: string }) {
  return (
    <div className="pointer-events-none relative flex items-center">
      <span className="relative grid size-4 place-items-center">
        <motion.span
          className="absolute inset-0 rounded-full bg-sky/40"
          animate={{ scale: [1, 3.2], opacity: [0.55, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
        />
        <span className="size-4 rounded-full bg-sky shadow-[0_0_0_3px_white,0_4px_10px_rgba(43,169,225,0.6)] dark:shadow-[0_0_0_3px_#14233f,0_4px_12px_rgba(43,169,225,0.7)]" />
      </span>
      {label && (
        <span className="glass absolute left-6 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-ink">
          {label}
        </span>
      )}
    </div>
  )
}
