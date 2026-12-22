import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/misc'
import { useT } from '@/i18n'
import { STATUS_LABEL, STATUS_TONE } from '@/lib/labels'
import { formatLei, formatRange, rentalDays } from '@/lib/utils'
import type { Reservation } from '@/types'
import { count, isNew, timeAgo } from './RequestMeta'

const COLS = 'sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1.2fr)_minmax(0,1fr)_96px_112px_20px]'

export function RequestsList({ requests, onOpen }: { requests: Reservation[]; onOpen: (id: string) => void }) {
  const t = useT()
  return (
    <div className="glass sheen overflow-hidden rounded-[26px]">
      <div className={`hidden gap-4 border-b border-line px-5 py-3 text-xs font-medium tracking-wide text-muted uppercase sm:grid ${COLS}`}>
        <span>{t('Client', 'Customer')}</span>
        <span>{t('Perioadă', 'Dates')}</span>
        <span>{t('Echipament', 'Equipment')}</span>
        <span className="text-right">{t('Total', 'Total')}</span>
        <span>{t('Stare', 'Status')}</span>
        <span />
      </div>
      <ul>
        <AnimatePresence initial={false}>
          {requests.map((r, i) => (
            <motion.li
              key={r.id}
              layout="position"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0, transition: { delay: Math.min(i, 10) * 0.025 } }}
              exit={{ opacity: 0 }}
              className="border-b border-line last:border-b-0"
            >
              <button
                type="button"
                onClick={() => onOpen(r.id)}
                className={`grid w-full cursor-pointer grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 px-5 py-3.5 text-left transition-colors hover:bg-white/50 focus-visible:bg-white/50 focus-visible:outline-none dark:hover:bg-white/[0.04] ${COLS}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Avatar name={r.customer.name} size={34} />
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-[15px] font-medium tracking-tight">{r.customer.name}</span>
                      {r.status === 'pending' && isNew(r) && <span className="size-2 shrink-0 rounded-full bg-sunset" />}
                    </span>
                    <span className="block truncate text-xs text-muted">{t('Primită', 'Received')} {timeAgo(r.createdAt, t)}</span>
                  </span>
                </span>

                <span className="justify-self-end sm:hidden">
                  <Badge tone={STATUS_TONE[r.status]} dot>
                    {t.loc(STATUS_LABEL[r.status])}
                  </Badge>
                </span>

                <span className="col-span-2 text-[13px] sm:col-span-1 sm:text-sm">
                  <span className="block text-ink">{formatRange(r.startDate, r.endDate)}</span>
                  <span className="text-xs text-muted">
                    {count(t, rentalDays(r.startDate, r.endDate), ['zi', 'zile'], ['day', 'days'])} · {t('ridicare la', 'pickup')} {r.pickupTime}
                  </span>
                </span>

                <span className="flex flex-wrap items-center gap-1.5 text-muted sm:gap-2">
                  {r.items.map((it, idx) => (
                    <span key={idx} title={`${it.name} · ${it.size}`} className="inline-flex items-center gap-1 text-xs">
                      <EquipmentIcon type={it.type} className="size-4 text-teal" />
                      <span className="tabular-nums">{it.size}</span>
                    </span>
                  ))}
                </span>

                <span className="text-right text-[15px] font-semibold tracking-tight tabular-nums">{formatLei(r.total)}</span>

                <span className="hidden sm:block">
                  <Badge tone={STATUS_TONE[r.status]} dot>
                    {t.loc(STATUS_LABEL[r.status])}
                  </Badge>
                </span>

                <ChevronRight className="hidden size-4 text-muted sm:block" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}
