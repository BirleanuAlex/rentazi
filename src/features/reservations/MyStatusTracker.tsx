import { motion } from 'framer-motion'
import { Check, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Localized, ReservationStatus } from '@/types'
import { useT } from '@/i18n'

const STEPS: { key: ReservationStatus; label: Localized }[] = [
  { key: 'pending', label: { ro: 'Trimisă', en: 'Requested' } },
  { key: 'accepted', label: { ro: 'Acceptată', en: 'Accepted' } },
  { key: 'picked_up', label: { ro: 'Ridicată', en: 'Picked up' } },
  { key: 'returned', label: { ro: 'Returnată', en: 'Returned' } },
]

/** Pending → Accepted → Picked up → Returned, or a declined notice. */
export function MyStatusTracker({ status }: { status: ReservationStatus }) {
  const t = useT()
  if (status === 'rejected') {
    return (
      <div className="flex items-start gap-2.5 rounded-2xl bg-red-500/[0.08] px-3.5 py-3 text-sm text-red-600 dark:text-red-400">
        <XCircle className="mt-0.5 size-4 shrink-0" />
        <span>
          <span className="font-medium">{t('Centrul nu a putut accepta această rezervare.', 'The shop couldn’t take this booking.')}</span>{' '}
          <span className="opacity-80">{t('Este posibil ca mărimile tale să nu fie disponibile în aceste zile. Încearcă un alt centru din apropiere.', 'Your sizes may be out of stock for these dates. Try another shop nearby.')}</span>
        </span>
      </div>
    )
  }

  const current = STEPS.findIndex((s) => s.key === status)
  return (
    <div>
      <div className="relative flex items-center justify-between">
        <div className="absolute inset-x-3 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-black/[0.06] dark:bg-white/[0.08]" />
        <motion.div
          className="absolute top-1/2 left-3 h-[3px] -translate-y-1/2 rounded-full bg-gradient-to-r from-teal to-sky"
          initial={{ width: 0 }}
          animate={{ width: `calc((100% - 1.5rem) * ${current / (STEPS.length - 1)})` }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        />
        {STEPS.map((s, i) => {
          const done = i < current || (i === current && status === 'returned')
          const active = i === current && !done
          return (
            <span
              key={s.key}
              className={cn(
                'relative grid size-6 place-items-center rounded-full border-2 transition-colors',
                done && 'border-transparent bg-teal text-white',
                active && (status === 'pending' ? 'border-sunset bg-white dark:bg-navy' : 'border-teal bg-white dark:bg-navy'),
                !done && !active && 'border-line bg-white dark:border-white/15 dark:bg-navy',
              )}
            >
              {done && <Check className="size-3.5" strokeWidth={3} />}
              {active && (
                <>
                  {status === 'pending' && <span className="absolute inset-0 animate-ping rounded-full bg-sunset/30" />}
                  <span className={cn('size-2 rounded-full', status === 'pending' ? 'bg-sunset' : 'bg-teal')} />
                </>
              )}
            </span>
          )
        })}
      </div>
      <div className="mt-2 flex justify-between text-[11px] font-medium sm:text-xs">
        {STEPS.map((s, i) => (
          <span
            key={s.key}
            className={cn(
              'w-16 first:text-left last:text-right [&:not(:first-child):not(:last-child)]:text-center',
              i <= current ? 'text-ink' : 'text-muted',
            )}
          >
            {t.loc(s.label)}
          </span>
        ))}
      </div>
    </div>
  )
}
