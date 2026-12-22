import type { T } from '@/i18n'
import type { InventoryUnit, UnitStatus } from '@/types'

/** Solid fills for bars and dots, matching UNIT_TONE in lib/labels. */
export const UNIT_FILL: Record<UnitStatus, string> = {
  available: 'bg-teal',
  reserved: 'bg-sunset',
  rented: 'bg-sky',
  maintenance: 'bg-slate/60',
}

export const UNIT_ORDER: UnitStatus[] = ['available', 'reserved', 'rented', 'maintenance']

export function countByStatus(units: InventoryUnit[]) {
  const c: Record<UnitStatus, number> = { available: 0, reserved: 0, rented: 0, maintenance: 0 }
  for (const u of units) c[u.status]++
  return c
}

/** Numeric-aware size sort so "150" < "165" and "S" / "M" stay in order. */
const SIZE_RANK: Record<string, number> = { XS: 1, S: 2, M: 3, L: 4, XL: 5 }
export function compareSize(a: string, b: string) {
  const na = parseFloat(a)
  const nb = parseFloat(b)
  if (!isNaN(na) && !isNaN(nb)) return na - nb
  return (SIZE_RANK[a] ?? 99) - (SIZE_RANK[b] ?? 99) || a.localeCompare(b)
}

/**
 * Walk-in names come from lib/inventory as English data ("Walk-in · D. Rusu", "Ski school group").
 * Show them in the current language without touching the data.
 */
export function customerLabel(name: string, t: T) {
  if (name === 'Ski school group') return t('Grupă școala de schi', 'Ski school group')
  return name.replace(/^Walk-in · /, t('Fără rezervare · ', 'Walk-in · '))
}

/** Name for the avatar initials, without the walk-in prefix. */
export const avatarName = (name: string) => name.replace(/^Walk-in · /, '')
