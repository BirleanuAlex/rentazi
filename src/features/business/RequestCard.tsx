import { motion } from 'framer-motion'
import { CalendarDays, Check, Clock, X } from 'lucide-react'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { Avatar } from '@/components/ui/misc'
import { Button } from '@/components/ui/Button'
import { useT } from '@/i18n'
import { cn, formatLei, formatRange, rentalDays } from '@/lib/utils'
import type { Reservation } from '@/types'
import type { RequestActions } from './RequestActions'
import { isNew, startHint } from './RequestMeta'

interface Props {
  r: Reservation
  actions: RequestActions
  onOpen: (id: string) => void
}

export function RequestCard({ r, actions, onOpen }: Props) {
  const t = useT()
  const busy = actions.busy[r.id]
  const days = rentalDays(r.startDate, r.endDate)
  const hint = startHint(r, t)
  const fresh = r.status === 'pending' && isNew(r)

  return (
    <motion.div
      layout
      layoutId={`req-${r.id}`}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 420, damping: 36 }}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(r.id)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen(r.id))}
      className={cn(
        'group relative cursor-pointer rounded-[20px] border border-white/70 bg-white/75 p-3.5 shadow-[0_1px_2px_rgba(20,35,63,0.05),0_8px_24px_-14px_rgba(20,35,63,0.25)] outline-none',
        'transition-[box-shadow,background-color] hover:bg-white hover:shadow-[0_2px_4px_rgba(20,35,63,0.06),0_16px_32px_-14px_rgba(20,35,63,0.3)] focus-visible:ring-4 focus-visible:ring-teal/25',
        'dark:border-white/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.09]',
        r.status === 'rejected' && 'opacity-70',
      )}
    >
      <div className="flex items-center gap-3">
        <Avatar name={r.customer.name} size={36} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[15px] font-semibold tracking-tight">{r.customer.name}</span>
            {fresh && (
              <span className="relative flex size-2 shrink-0" title={t('Nouă, din ultimele 24 de ore', 'New in the last 24h')}>
                <span className="absolute inset-0 animate-ping rounded-full bg-sunset/60" />
                <span className="relative size-2 rounded-full bg-sunset" />
              </span>
            )}
          </div>
          <div className="text-xs text-muted">#{r.id.replace(/^r-/, '')}</div>
        </div>
        <span className="text-[15px] font-semibold tracking-tight tabular-nums">{formatLei(r.total)}</span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays className="size-3.5" />
          {formatRange(r.startDate, r.endDate)}
          <span className="text-muted/70">· {t(`${days} ${days === 1 ? 'zi' : 'zile'}`, `${days}d`)}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-3.5" />
          {r.pickupTime}
        </span>
        {hint && r.status !== 'returned' && r.status !== 'rejected' && (
          <span className="rounded-full bg-teal/12 px-2 py-0.5 text-[11px] font-medium text-teal-600 dark:text-teal">{hint}</span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {r.items.map((i, idx) => (
          <span
            key={idx}
            title={i.name}
            className="inline-flex h-7 items-center gap-1.5 rounded-full bg-black/[0.04] px-2.5 text-xs font-medium text-ink/80 dark:bg-white/[0.07]"
          >
            <EquipmentIcon type={i.type} className="size-3.5 text-teal" />
            {i.size}
          </span>
        ))}
      </div>

      {r.status === 'pending' && (
        <div className="mt-3.5 flex gap-2" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
          <Button
            size="sm"
            className="flex-1"
            loading={busy === 'accepted'}
            disabled={!!busy}
            onClick={() => actions.run(r, 'accepted')}
          >
            {busy !== 'accepted' && <Check className="size-4" />}
            {t('Acceptă', 'Accept')}
          </Button>
          <Button
            size="sm"
            variant="danger"
            className="flex-1"
            loading={busy === 'rejected'}
            disabled={!!busy}
            onClick={() => actions.run(r, 'rejected')}
          >
            {busy !== 'rejected' && <X className="size-4" />}
            {t('Refuză', 'Decline')}
          </Button>
        </div>
      )}
    </motion.div>
  )
}
