import { RotateCcw } from 'lucide-react'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { Chip } from '@/components/ui/Badge'
import { Select } from '@/components/ui/Field'
import { useT } from '@/i18n'
import { LEVEL_LABEL, TYPE_LABEL } from '@/lib/labels'
import { cn, formatLei } from '@/lib/utils'
import type { EquipmentType } from '@/types'
import { ALL_TYPES, PRICE_MAX, PRICE_MIN, type SearchFilters } from './useSearchFilters'

interface Props {
  filters: SearchFilters
  onChange: (patch: Partial<SearchFilters>) => void
  onClear: () => void
  activeCount: number
  className?: string
}

export function Filters({ filters, onChange, onClear, activeCount, className }: Props) {
  const t = useT()
  const levelOptions = [
    { value: 'any', label: t('Orice nivel', 'Any level') },
    ...(['beginner', 'intermediate', 'advanced'] as const).map((l) => ({ value: l, label: t.loc(LEVEL_LABEL[l]) })),
  ]
  const toggle = (type: EquipmentType) =>
    onChange({
      types: filters.types.includes(type) ? filters.types.filter((x) => x !== type) : [...filters.types, type],
    })

  return (
    <div className={cn('flex flex-wrap items-center gap-x-3 gap-y-3', className)}>
      <div className="no-scrollbar -mx-4 flex w-[calc(100%+2rem)] gap-2 overflow-x-auto px-4 sm:mx-0 sm:w-auto sm:px-0">
        {ALL_TYPES.map((type) => (
          <Chip key={type} active={filters.types.includes(type)} onClick={() => toggle(type)}>
            <EquipmentIcon type={type} className="size-3.5" />
            {t.loc(TYPE_LABEL[type])}
          </Chip>
        ))}
      </div>

      <div className="w-[9.5rem]">
        <Select
          aria-label={t('Nivel', 'Skill level')}
          value={filters.level}
          onChange={(e) => onChange({ level: e.target.value as SearchFilters['level'] })}
          options={levelOptions}
          className="h-9 rounded-full text-[13px] font-medium"
        />
      </div>

      <label className="flex h-9 min-w-[13rem] flex-1 items-center gap-3 rounded-full border border-line bg-field px-3.5 sm:max-w-[17rem]">
        <span className="shrink-0 text-[13px] font-medium whitespace-nowrap text-muted">{t('Max. / zi', 'Max / day')}</span>
        <input
          type="range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={5}
          value={filters.maxPrice}
          onChange={(e) => onChange({ maxPrice: Number(e.target.value) })}
          aria-label={t('Preț maxim pe zi', 'Maximum price per day')}
          className="h-1 min-w-0 flex-1 cursor-pointer"
        />
        <span className="w-14 shrink-0 text-right text-[13px] font-semibold tabular-nums">
          {filters.maxPrice >= PRICE_MAX ? t('Oricât', 'Any') : formatLei(filters.maxPrice)}
        </span>
      </label>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-muted transition hover:bg-black/5 hover:text-ink dark:hover:bg-white/10"
        >
          <RotateCcw className="size-3.5" />
          {t('Resetează', 'Clear')}{activeCount > 1 ? ` (${activeCount})` : ''}
        </button>
      )}
    </div>
  )
}
