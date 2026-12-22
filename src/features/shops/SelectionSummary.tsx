import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, ShoppingBag, X } from 'lucide-react'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { Button } from '@/components/ui/Button'
import { GlassCard } from '@/components/ui/GlassCard'
import { useT } from '@/i18n'
import { formatLei, formatRange, rentalDays } from '@/lib/utils'
import { count, DAYS, ITEMS, dailyTotal, type SelectedItem } from './selection'

interface Props {
  items: SelectedItem[]
  start: string
  end: string
  onRemove: (id: string) => void
  onRequest: () => void
}

export function SelectionSummary({ items, start, end, onRemove, onRequest }: Props) {
  const t = useT()
  const days = rentalDays(start, end)
  const total = dailyTotal(items) * days
  return (
    <GlassCard strong className="p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold tracking-tight">{t('Selecția ta', 'Your selection')}</h3>
        <span className="text-xs text-muted">{count(t, items.length, ...ITEMS)}</span>
      </div>

      {items.length === 0 ? (
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-dashed border-line px-4 py-5 text-sm text-muted">
          <ShoppingBag className="size-5 shrink-0" />
          {t('Adaugă schiuri, o placă sau accesorii din catalog.', 'Add skis, a board or accessories from the catalogue.')}
        </div>
      ) : (
        <ul className="mt-3 space-y-1">
          <AnimatePresence initial={false}>
            {items.map(({ item, size }) => (
              <motion.li
                key={item.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-3 overflow-hidden py-1.5 text-sm"
              >
                <EquipmentIcon type={item.type} className="size-4 shrink-0 text-muted" />
                <span className="min-w-0 flex-1 truncate">
                  {item.brand} {item.model}
                  <span className="ml-1.5 text-xs text-muted">· {size}</span>
                </span>
                <span className="tabular-nums text-muted">{formatLei(item.pricePerDay)}</span>
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  aria-label={t(`Elimină ${item.model}`, `Remove ${item.model}`)}
                  className="grid size-6 cursor-pointer place-items-center rounded-full text-muted transition hover:bg-black/5 hover:text-ink dark:hover:bg-white/10"
                >
                  <X className="size-3.5" />
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      <div className="mt-4 flex items-center gap-2 rounded-2xl bg-black/[0.04] px-3.5 py-2.5 text-sm dark:bg-white/[0.06]">
        <CalendarDays className="size-4 text-muted" />
        <span className="flex-1">{start && end ? formatRange(start, end) : t('Alege perioada', 'Pick dates')}</span>
        <span className="text-muted">{count(t, days, ...DAYS)}</span>
      </div>

      <div className="mt-4 flex items-baseline justify-between">
        <span className="text-sm text-muted">{t('Total estimat', 'Est. total')}</span>
        <motion.span
          key={total}
          initial={{ opacity: 0.4, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-semibold tracking-tight tabular-nums"
        >
          {formatLei(total)}
        </motion.span>
      </div>
      <Button variant="accent" size="lg" className="mt-4 w-full" disabled={items.length === 0} onClick={onRequest}>
        {t('Trimite cererea de rezervare', 'Send reservation request')}
      </Button>
      <p className="mt-2.5 text-center text-xs text-muted">{t('Nu plătești acum — centrul de închiriere confirmă mai întâi.', 'No payment now — the shop confirms first.')}</p>
    </GlassCard>
  )
}
