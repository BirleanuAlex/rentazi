import { motion } from 'framer-motion'
import { useState } from 'react'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { Badge } from '@/components/ui/Badge'
import { GlassCard } from '@/components/ui/GlassCard'
import { useT } from '@/i18n'
import { TYPE_LABEL, UNIT_LABEL, UNIT_TONE } from '@/lib/labels'
import { cn, formatDate } from '@/lib/utils'
import type { InventoryUnit } from '@/types'
import { InventoryStatusBar } from './InventoryStatusBar'
import { compareSize, countByStatus, customerLabel, UNIT_FILL } from './InventoryShared'
import { roCount } from './RequestMeta'

interface Props {
  name: string
  units: InventoryUnit[]
  /** All units of this model (ignores filters) for the availability summary. */
  allUnits: InventoryUnit[]
  onSelect: (u: InventoryUnit) => void
  index: number
}

export function InventoryModelGroup({ name, units, allUnits, onSelect, index }: Props) {
  const t = useT()
  const counts = countByStatus(allUnits)
  const type = allUnits[0]!.type
  const [expanded, setExpanded] = useState(false)
  // Units that are out or booked come first: that is what the counter staff looks for.
  const busy = (u: InventoryUnit) => (u.status === 'available' ? 1 : 0)
  const sorted = [...units].sort(
    (a, b) => busy(a) - busy(b) || compareSize(a.size, b.size) || a.code.localeCompare(b.code),
  )
  const LIMIT = 10
  const visible = expanded ? sorted : sorted.slice(0, LIMIT)

  return (
    <GlassCard
      className="p-5 sm:p-6"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.04, ease: [0.32, 0.72, 0, 1] }}
    >
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-teal/10 text-teal">
          <EquipmentIcon type={type} className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold tracking-tight">{name}</h3>
          <p className="text-[13px] text-muted">
            {t.loc(TYPE_LABEL[type])} · {t(roCount(allUnits.length, 'unitate', 'unități'), `${allUnits.length} units`)}
          </p>
        </div>
        <div className="w-full sm:w-52">
          <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
            <span className="text-muted">{t('Disponibilitate', 'Availability')}</span>
            <span>
              <span className="font-semibold tabular-nums">{counts.available}</span>
              <span className="text-muted">{t(` din ${allUnits.length} ${counts.available === 1 ? 'liberă' : 'libere'}`, ` of ${allUnits.length} free`)}</span>
            </span>
          </div>
          <InventoryStatusBar counts={counts} compact />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {visible.map((u) => (
          <motion.button
            key={u.id}
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelect(u)}
            className={cn(
              'group flex cursor-pointer flex-col gap-1.5 rounded-2xl border border-line bg-field p-3 text-left transition hover:border-teal/40 hover:bg-white/80 hover:shadow-md dark:hover:bg-white/10',
              u.status === 'maintenance' && 'opacity-70',
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <span className={cn('size-2 rounded-full', UNIT_FILL[u.status])} />
                <span className="font-mono text-[13px] font-semibold tabular-nums">{u.code}</span>
              </span>
              <span className="rounded-md bg-black/[0.05] px-1.5 py-0.5 text-[11px] font-medium text-muted tabular-nums dark:bg-white/[0.08]">
                {u.size}
              </span>
            </div>
            <Badge tone={UNIT_TONE[u.status]} className="h-5 self-start px-2 text-[11px]">
              {t.loc(UNIT_LABEL[u.status])}
            </Badge>
            {(u.status === 'reserved' || u.status === 'rented') && u.customerName ? (
              <div className="min-w-0 text-xs leading-snug">
                <p className="truncate font-medium">{customerLabel(u.customerName, t)}</p>
                {u.until && (
                  <p className="text-muted">
                    {u.status === 'reserved' ? t('ridicare ', 'pickup ') : t('până pe ', 'until ')}
                    {formatDate(u.until)}
                  </p>
                )}
              </div>
            ) : (
              <p className="text-xs text-muted">{u.status === 'maintenance' ? t('Ceruire și cante', 'Waxing & edges') : t('Pe raft', 'On the rack')}</p>
            )}
          </motion.button>
        ))}
      </div>
      {sorted.length > LIMIT && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="mt-3 cursor-pointer text-[13px] font-medium text-teal hover:underline"
        >
          {expanded ? t('Arată mai puține', 'Show less') : t(`Arată toate cele ${roCount(sorted.length, 'unitate', 'unități')}`, `Show all ${sorted.length} units`)}
        </button>
      )}
    </GlassCard>
  )
}
