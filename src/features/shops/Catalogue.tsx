import { AnimatePresence, motion } from 'framer-motion'
import { Check, Info, Plus, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { Badge, type Tone } from '@/components/ui/Badge'
import { Segmented } from '@/components/ui/Segmented'
import { useT } from '@/i18n'
import { LEVEL_LABEL, TYPE_LABEL } from '@/lib/labels'
import { recommendedSize } from '@/lib/sizing'
import { cn, formatLei } from '@/lib/utils'
import type { EquipmentItem, EquipmentType, SkillLevel, UserProfile } from '@/types'
import { count, type Selection } from './selection'

const ORDER: EquipmentType[] = ['skis', 'snowboard', 'boots', 'helmet', 'poles']
const LEVEL_TONE: Record<SkillLevel, Tone> = { beginner: 'sky', intermediate: 'teal', advanced: 'sunset' }

const TYPE_TINT: Record<EquipmentType, string> = {
  skis: 'from-teal/20 to-sky/10 text-teal',
  snowboard: 'from-sunset/20 to-sunset/5 text-sunset',
  boots: 'from-sky/20 to-sky/5 text-sky',
  helmet: 'from-navy/10 to-navy/0 text-navy dark:from-white/15 dark:text-white',
  poles: 'from-slate/25 to-slate/5 text-slate',
}

interface Props {
  equipment: EquipmentItem[]
  profile: UserProfile
  selection: Selection
  onToggle: (item: EquipmentItem, size: string) => void
  onSize: (item: EquipmentItem, size: string) => void
}

export function Catalogue({ equipment, profile, selection, onToggle, onSize }: Props) {
  const t = useT()
  const types = useMemo(() => ORDER.filter((t) => equipment.some((e) => e.type === t)), [equipment])
  const initial = types.includes(profile.preferred) ? profile.preferred : types[0]!
  const [tab, setTab] = useState<EquipmentType>(initial)
  const items = equipment.filter((e) => e.type === tab)

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{t('Catalog', 'Catalogue')}</h2>
          <p className="text-sm text-muted">
            {t('Mărimile potrivite măsurătorilor tale sunt evidențiate.', 'Sizes matched to your measurements are highlighted.')}
          </p>
        </div>
        <p className="inline-flex items-center gap-1 text-xs text-muted/80">
          <Info className="size-3.5" />
          {t('Catalogul și prețurile sunt exemple pentru demo.', 'Catalogue and prices are sample data for this demo.')}
        </p>
      </div>
      <div className="no-scrollbar -mx-4 mb-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <Segmented
          value={tab}
          onChange={setTab}
          options={types.map((type) => {
            const count = equipment.filter((e) => e.type === type && e.id in selection).length
            return {
              value: type,
              label: (
                <>
                  {t.loc(TYPE_LABEL[type])}
                  {count > 0 && (
                    <span className="grid size-4.5 place-items-center rounded-full bg-sunset text-[10px] font-semibold text-white">
                      {count}
                    </span>
                  )}
                </>
              ),
            }
          })}
        />
      </div>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.ul
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
          className="space-y-3"
        >
          {items.map((item) => (
            <CatalogueRow
              key={item.id}
              item={item}
              recommended={recommendedSize(item, profile)}
              chosen={selection[item.id]}
              onToggle={onToggle}
              onSize={onSize}
            />
          ))}
        </motion.ul>
      </AnimatePresence>
    </section>
  )
}

function CatalogueRow({
  item,
  recommended,
  chosen,
  onToggle,
  onSize,
}: {
  item: EquipmentItem
  recommended: string
  chosen: string | undefined
  onToggle: Props['onToggle']
  onSize: Props['onSize']
}) {
  const t = useT()
  const added = chosen !== undefined
  const [preview, setPreview] = useState(recommended)
  const active = chosen ?? preview

  return (
    <li
      className={cn(
        'glass sheen rounded-[24px] p-4 transition-shadow sm:p-5',
        added && 'ring-2 ring-teal/45',
      )}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            'grid size-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br sm:size-14',
            TYPE_TINT[item.type],
          )}
        >
          <EquipmentIcon type={item.type} className="size-6" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
            <div className="min-w-0">
              <p className="text-[13px] text-muted">{item.brand}</p>
              <h3 className="text-[17px] font-semibold tracking-tight">{item.model}</h3>
            </div>
            <div className="text-right">
              <span className="text-lg font-semibold tracking-tight">{formatLei(item.pricePerDay)}</span>
              <span className="text-[13px] text-muted"> / {t('zi', 'day')}</span>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Badge tone={LEVEL_TONE[item.level]}>{t.loc(LEVEL_LABEL[item.level])}</Badge>
            <span className="text-xs text-muted">{count(t, item.sizes.length, ['mărime', 'mărimi'], ['size', 'sizes'])}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 py-1">
          {item.sizes.map((s) => {
            const isActive = s === active
            const isRec = s === recommended
            return (
              <button
                key={s}
                type="button"
                onClick={() => (added ? onSize(item, s) : setPreview(s))}
                title={isRec ? t('Recomandat pentru tine', 'Recommended for you') : undefined}
                className={cn(
                  'relative inline-flex h-8 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full border px-2.5 text-[13px] font-medium tabular-nums transition-all active:scale-95',
                  isActive
                    ? 'border-transparent bg-navy text-white shadow-md dark:bg-white dark:text-navy'
                    : isRec
                      ? 'border-teal/50 bg-teal/10 text-teal-600 dark:text-teal'
                      : 'border-line bg-field text-ink hover:bg-white/80 dark:hover:bg-white/10',
                )}
              >
                {isRec && <Sparkles className={cn('size-3', isActive ? 'text-sunset' : '')} />}
                {s}
              </button>
            )
          })}
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => onToggle(item, active)}
          aria-pressed={added}
          className={cn(
            'inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 self-end rounded-full px-4 text-sm font-medium transition-colors sm:self-auto',
            added
              ? 'bg-teal text-white shadow-[0_8px_20px_-8px_rgba(18,168,157,0.7)]'
              : 'border border-line bg-field text-ink hover:bg-white/80 dark:hover:bg-white/10',
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={added ? 'a' : 'b'}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 28 }}
              className="flex"
            >
              {added ? <Check className="size-4" /> : <Plus className="size-4" />}
            </motion.span>
          </AnimatePresence>
          {added ? `${t('Adăugat', 'Added')} · ${active}` : t('Adaugă', 'Add')}
        </motion.button>
      </div>
    </li>
  )
}
