import { ArrowUpRight, Clock } from 'lucide-react'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { GlassCard } from '@/components/ui/GlassCard'
import { Avatar } from '@/components/ui/misc'
import { useT } from '@/i18n'
import { formatDate, isoDate } from '@/lib/utils'
import type { InventoryUnit } from '@/types'
import { avatarName, customerLabel } from './InventoryShared'
import { roCount } from './RequestMeta'

interface Props {
  units: InventoryUnit[]
  onSelect: (u: InventoryUnit) => void
}

/** "Who has what right now": rented units grouped by customer, soonest due back first. */
export function InventoryOutNow({ units, onSelect }: Props) {
  const t = useT()
  const rented = units.filter((u) => u.status === 'rented')
  const byCustomer = new Map<string, InventoryUnit[]>()
  for (const u of rented) {
    const key = u.customerName ?? t('Necunoscut', 'Unknown')
    byCustomer.set(key, [...(byCustomer.get(key) ?? []), u])
  }
  const rows = [...byCustomer.entries()]
    .map(([name, list]) => ({ name, list, due: list.map((u) => u.until ?? '').sort()[0] ?? '' }))
    .sort((a, b) => a.due.localeCompare(b.due))
  const today = isoDate(new Date())

  return (
    <GlassCard className="p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">{t('Închiriate acum', 'Out right now')}</h2>
          <p className="text-[13px] text-muted">
            {t(
              `${roCount(rented.length, 'unitate', 'unități')} la ${roCount(rows.length, 'client', 'clienți')}`,
              `${rented.length} units with ${rows.length} ${rows.length === 1 ? 'customer' : 'customers'}`,
            )}
          </p>
        </div>
        <span className="grid size-9 place-items-center rounded-xl bg-sky/10 text-sky">
          <ArrowUpRight className="size-4.5" />
        </span>
      </div>
      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">{t('Nimic nu e închiriat acum. Tot echipamentul e pe rafturi.', 'Nothing is out at the moment. Everything is on the racks.')}</p>
      ) : (
        <ul className="-mx-2 max-h-[320px] divide-y divide-line overflow-y-auto">
          {rows.map(({ name, list, due }) => {
            const overdue = due && due < today
            const dueToday = due === today
            return (
              <li key={name} className="flex items-center gap-3 px-2 py-2.5">
                <Avatar name={avatarName(name)} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{customerLabel(name, t)}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {list.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => onSelect(u)}
                        className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full bg-black/[0.04] px-2 text-xs text-muted transition hover:bg-sky/15 hover:text-ink dark:bg-white/[0.06]"
                        title={`${u.name} · ${t('mărime', 'size')} ${u.size}`}
                      >
                        <EquipmentIcon type={u.type} className="size-3" />
                        <span className="font-mono tabular-nums">{u.code}</span>
                        <span className="opacity-70">· {u.size}</span>
                      </button>
                    ))}
                  </div>
                </div>
                {due && (
                  <span
                    className={
                      overdue
                        ? 'inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap text-red-500'
                        : dueToday
                          ? 'inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap text-sunset'
                          : 'inline-flex items-center gap-1 text-xs whitespace-nowrap text-muted'
                    }
                  >
                    <Clock className="size-3.5" />
                    {overdue ? t('Întârziere · ', 'Overdue · ') : dueToday ? t('Se returnează azi', 'Due today') : t('Revine pe ', 'Back ')}
                    {!dueToday && formatDate(due)}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </GlassCard>
  )
}
