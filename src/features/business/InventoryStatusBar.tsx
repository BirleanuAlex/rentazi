import { motion } from 'framer-motion'
import { useT } from '@/i18n'
import { UNIT_LABEL } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { UnitStatus } from '@/types'
import { UNIT_FILL, UNIT_ORDER } from './InventoryShared'

interface Props {
  counts: Record<UnitStatus, number>
  /** Compact = thin bar without legend (used per model). */
  compact?: boolean
  className?: string
}

/** Stacked horizontal bar showing the fleet's status split in brand colours. */
export function InventoryStatusBar({ counts, compact, className }: Props) {
  const t = useT()
  const total = UNIT_ORDER.reduce((s, k) => s + counts[k], 0) || 1
  return (
    <div className={className}>
      <div
        className={cn(
          'flex w-full gap-[3px] overflow-hidden rounded-full bg-black/[0.05] dark:bg-white/[0.07]',
          compact ? 'h-1.5' : 'h-3',
        )}
        role="img"
        aria-label={UNIT_ORDER.map((k) => `${t.loc(UNIT_LABEL[k])}: ${counts[k]}`).join(', ')}
      >
        {UNIT_ORDER.filter((k) => counts[k] > 0).map((k, i) => (
          <motion.div
            key={k}
            className={cn('h-full first:rounded-l-full last:rounded-r-full', UNIT_FILL[k])}
            initial={{ width: 0 }}
            animate={{ width: `${(counts[k] / total) * 100}%` }}
            transition={{ duration: 0.7, delay: i * 0.06, ease: [0.32, 0.72, 0, 1] }}
          />
        ))}
      </div>
      {!compact && (
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px]">
          {UNIT_ORDER.map((k) => (
            <span key={k} className="inline-flex items-center gap-2 text-muted">
              <span className={cn('size-2.5 rounded-full', UNIT_FILL[k])} />
              {t.loc(UNIT_LABEL[k])}
              <span className="font-semibold text-ink tabular-nums">{counts[k]}</span>
              <span className="tabular-nums">· {Math.round((counts[k] / total) * 100)}%</span>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
