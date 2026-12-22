import { motion } from 'framer-motion'
import { ArrowUpRight, GraduationCap, MapPin } from 'lucide-react'
import { ShopArt } from '@/components/ShopArt'
import { useT } from '@/i18n'
import type { Shop } from '@/types'

export function ShopHero({ shop }: { shop: Shop }) {
  const t = useT()
  // The school badge already says it; don't repeat a "ski school" tag next to it.
  const tags = shop.school ? shop.tags.filter((tag) => tag.en !== 'Ski school') : shop.tags
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      className="relative overflow-hidden rounded-[30px] shadow-[0_24px_60px_-28px_rgba(20,35,63,0.45)]"
    >
      <ShopArt hue={shop.hue} seed={shop.id} className="h-[320px] w-full sm:h-[360px]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/35 via-transparent to-transparent" />
      <div className="absolute inset-x-3 bottom-3 sm:inset-x-5 sm:bottom-5">
        <div className="glass-strong sheen rounded-[24px] p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[13px] font-medium tracking-wide text-teal uppercase">
                {shop.resort === shop.town ? shop.resort : `${shop.resort} · ${shop.town}`}
              </p>
              <h1 className="mt-0.5 text-2xl font-semibold tracking-tight sm:text-[34px] sm:leading-tight">
                {shop.name}
              </h1>
            </div>
            <a
              href={shop.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-line bg-field px-3.5 text-sm font-medium text-ink shadow-sm backdrop-blur transition hover:bg-white/80 active:scale-[0.97] dark:hover:bg-white/10"
            >
              <MapPin className="size-4 text-teal" />
              {t('Deschide în Google Maps', 'Open in Google Maps')}
              <ArrowUpRight className="size-3.5 text-muted" />
            </a>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[13px] text-muted">
            <MapPin className="size-3.5 shrink-0" />
            {shop.address}
          </p>
          {(shop.school || tags.length > 0) && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {shop.school && (
                <span className="inline-flex items-center gap-1 rounded-full bg-teal/12 px-2.5 py-1 text-xs font-semibold text-teal-600 dark:text-teal">
                  <GraduationCap className="size-3.5" />
                  {t('Școală de schi și snowboard', 'Ski & snowboard school')}
                </span>
              )}
              {tags.map((tag) => (
                <span
                  key={tag.en}
                  className="rounded-full border border-line bg-field px-2.5 py-1 text-xs font-medium text-ink"
                >
                  {t.loc(tag)}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.section>
  )
}
