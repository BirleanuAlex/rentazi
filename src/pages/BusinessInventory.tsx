import { useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { CalendarClock, Layers, PackageCheck, PackageOpen, Search } from 'lucide-react'
import { listInventory, listShopReservations } from '@/api/reservations'
import { shopName } from '@/api/shops'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { Chip } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Field'
import { GlassCard } from '@/components/ui/GlassCard'
import { EmptyState, PageHeader, Skeleton, Stat } from '@/components/ui/misc'
import { InventoryModelGroup } from '@/features/business/InventoryModelGroup'
import { InventoryOutNow } from '@/features/business/InventoryOutNow'
import { countByStatus, customerLabel, UNIT_FILL, UNIT_ORDER } from '@/features/business/InventoryShared'
import { InventoryStatusBar } from '@/features/business/InventoryStatusBar'
import { InventoryUnitSheet } from '@/features/business/InventoryUnitSheet'
import { roCount } from '@/features/business/RequestMeta'
import { useT } from '@/i18n'
import { TYPE_LABEL, UNIT_LABEL } from '@/lib/labels'
import { useApi } from '@/lib/useApi'
import { cn } from '@/lib/utils'
import { useSession } from '@/store/session'
import type { EquipmentType, InventoryUnit, UnitStatus } from '@/types'

const TYPE_ORDER: EquipmentType[] = ['skis', 'snowboard', 'boots', 'helmet', 'poles']

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

export function BusinessInventory() {
  const t = useT()
  const shopId = useSession((s) => s.businessShopId)
  const { data: units } = useApi(() => listInventory(shopId), [shopId])
  const { data: reservations } = useApi(() => listShopReservations(shopId), [shopId])

  const [type, setType] = useState<EquipmentType | 'all'>('all')
  const [status, setStatus] = useState<UnitStatus | 'all'>('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const all = useMemo(() => units ?? [], [units])
  const counts = useMemo(() => countByStatus(all), [all])
  const total = all.length
  const inUse = counts.rented + counts.reserved
  const models = new Set(all.map((u) => u.equipmentId)).size
  const pct = (n: number) => (total ? Math.round((n / total) * 100) : 0)
  const utilisation = total ? Math.round((counts.rented / total) * 100) : 0

  const typeCounts = useMemo(() => {
    const c = new Map<EquipmentType, number>()
    for (const u of all) c.set(u.type, (c.get(u.type) ?? 0) + 1)
    return c
  }, [all])

  const byType = useMemo(() => (type === 'all' ? all : all.filter((u) => u.type === type)), [all, type])
  const statusCounts = useMemo(() => countByStatus(byType), [byType])

  const filtered = useMemo(() => {
    const q = norm(query.trim())
    return byType.filter((u) => {
      if (status !== 'all' && u.status !== status) return false
      if (!q) return true
      return [u.code, u.name, u.customerName ?? '', u.customerName ? customerLabel(u.customerName, t) : '', u.size].some((f) => norm(f).includes(q))
    })
  }, [byType, status, query, t])

  /** Groups (by model) that still have units after filtering, in catalogue order. */
  const groups = useMemo(() => {
    const map = new Map<string, { name: string; units: InventoryUnit[]; all: InventoryUnit[] }>()
    for (const u of all) {
      if (!map.has(u.equipmentId)) map.set(u.equipmentId, { name: u.name, units: [], all: [] })
      map.get(u.equipmentId)!.all.push(u)
    }
    for (const u of filtered) map.get(u.equipmentId)!.units.push(u)
    return [...map.entries()].filter(([, g]) => g.units.length > 0)
  }, [all, filtered])

  const selected = all.find((u) => u.id === selectedId) ?? null
  const selectedReservation = selected?.reservationId
    ? reservations?.find((r) => r.id === selected.reservationId)
    : undefined

  const clearFilters = () => {
    setType('all')
    setStatus('all')
    setQuery('')
  }

  return (
    <>
      <PageHeader eyebrow={shopName(shopId)} title={t('Inventar', 'Inventory')}>
        {t('Toate schiurile, plăcile, clăparii și căștile, și cine le are acum.', 'Every ski pair, board, boot and helmet, and who has it right now.')}
      </PageHeader>

      {!units ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[108px] rounded-[22px]" />
            ))}
          </div>
          <Skeleton className="h-24 rounded-[26px]" />
          <Skeleton className="h-64 rounded-[26px]" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label={t('Total unități', 'Total units')} value={total} hint={t(roCount(models, 'model', 'modele'), `${models} models`)} tone="navy" icon={<Layers className="size-4" />} />
            <Stat label={t('Disponibile', 'Available')} value={counts.available} hint={t(`${pct(counts.available)}% din inventar pe raft`, `${pct(counts.available)}% of fleet on the rack`)} tone="teal" icon={<PackageCheck className="size-4" />} />
            <Stat label={t('Rezervate', 'Reserved')} value={counts.reserved} hint={t('De ridicat', 'Awaiting pickup')} tone="sunset" icon={<CalendarClock className="size-4" />} />
            <Stat label={t('Închiriate', 'Rented out')} value={counts.rented} hint={t(`${utilisation}% grad de utilizare · ${inUse} alocate`, `${utilisation}% utilisation · ${inUse} committed`)} tone="sky" icon={<PackageOpen className="size-4" />} />
          </div>

          <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
            <GlassCard className="flex flex-col justify-between p-5 sm:p-6">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">{t('Starea inventarului', 'Fleet status')}</h2>
                <p className="text-[13px] text-muted">{t(`Distribuția în timp real pe toate cele ${roCount(total, 'unitate', 'unități')}`, `Live split across all ${total} units`)}</p>
              </div>
              <InventoryStatusBar counts={counts} className="mt-6" />
              <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {TYPE_ORDER.filter((k) => typeCounts.has(k)).map((k) => {
                  const list = all.filter((u) => u.type === k)
                  const free = list.filter((u) => u.status === 'available').length
                  return (
                    <div key={k} className="flex items-center gap-2.5 rounded-2xl bg-black/[0.03] px-3 py-2.5 dark:bg-white/[0.05]">
                      <EquipmentIcon type={k} className="size-4 text-teal" />
                      <div className="min-w-0 leading-tight">
                        <p className="truncate text-[13px] font-medium">{t.loc(TYPE_LABEL[k])}</p>
                        <p className="text-xs text-muted tabular-nums">
                          {free}/{list.length} {t(free === 1 ? 'liberă' : 'libere', 'free')}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </GlassCard>
            <InventoryOutNow units={all} onSelect={(u) => setSelectedId(u.id)} />
          </div>

          {/* Filters */}
          <div className="glass sticky top-20 z-10 space-y-3 rounded-[26px] p-3 sm:top-24 sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="no-scrollbar -mx-1 flex flex-1 gap-2 overflow-x-auto px-1">
                <Chip active={type === 'all'} onClick={() => setType('all')}>
                  {t('Toate', 'All')} <span className="opacity-60 tabular-nums">{total}</span>
                </Chip>
                {TYPE_ORDER.filter((k) => typeCounts.has(k)).map((k) => (
                  <Chip key={k} active={type === k} onClick={() => setType(k)}>
                    <EquipmentIcon type={k} className="size-3.5" />
                    {t.loc(TYPE_LABEL[k])} <span className="opacity-60 tabular-nums">{typeCounts.get(k)}</span>
                  </Chip>
                ))}
              </div>
              <div className="sm:w-72">
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('Cod, model sau client', 'Code, model or customer')}
                  icon={<Search className="size-4" />}
                  className="h-10"
                  aria-label={t('Caută în inventar', 'Search inventory')}
                />
              </div>
            </div>
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
              <StatusPill active={status === 'all'} onClick={() => setStatus('all')} label={t('Orice stare', 'Any status')} count={byType.length} />
              {UNIT_ORDER.map((s) => (
                <StatusPill
                  key={s}
                  active={status === s}
                  onClick={() => setStatus(status === s ? 'all' : s)}
                  label={t.loc(UNIT_LABEL[s])}
                  count={statusCounts[s]}
                  dot={UNIT_FILL[s]}
                />
              ))}
            </div>
          </div>

          {groups.length === 0 ? (
            <GlassCard>
              <EmptyState
                icon={<Search className="size-6" />}
                title={t('Nicio unitate găsită', 'No units match')}
                action={
                  <button type="button" onClick={clearFilters} className="cursor-pointer text-sm font-medium text-teal hover:underline">
                    {t('Resetează filtrele', 'Clear filters')}
                  </button>
                }
              >
                {t('Încearcă alt cod, model sau nume de client, ori lărgește filtrele.', 'Try another code, model or customer name, or widen the filters.')}
              </EmptyState>
            </GlassCard>
          ) : (
            <div className="space-y-4">
              <p className="px-1 text-[13px] text-muted">
                {t(
                  `${filtered.length} din ${roCount(total, 'unitate', 'unități')}, în ${roCount(groups.length, 'model', 'modele')}`,
                  `Showing ${filtered.length} of ${total} units in ${groups.length} ${groups.length === 1 ? 'model' : 'models'}`,
                )}
              </p>
              <AnimatePresence initial={false}>
                {groups.map(([id, g], i) => (
                  <InventoryModelGroup
                    key={id}
                    index={i}
                    name={g.name}
                    units={g.units}
                    allUnits={g.all}
                    onSelect={(u) => setSelectedId(u.id)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      )}

      <InventoryUnitSheet unit={selected} reservation={selectedReservation} onClose={() => setSelectedId(null)} />
    </>
  )
}

function StatusPill({
  active,
  onClick,
  label,
  count,
  dot,
}: {
  active: boolean
  onClick: () => void
  label: string
  count: number
  dot?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-medium whitespace-nowrap transition active:scale-95',
        active
          ? 'bg-white text-ink shadow-[0_2px_8px_rgba(20,35,63,0.12)] dark:bg-white/15'
          : 'text-muted hover:bg-black/[0.04] hover:text-ink dark:hover:bg-white/[0.06]',
      )}
    >
      {dot && <span className={cn('size-2 rounded-full', dot)} />}
      {label}
      <span className="tabular-nums opacity-60">{count}</span>
    </button>
  )
}
