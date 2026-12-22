import type { EquipmentItem } from '@/types'

/** equipmentId → chosen size */
export type Selection = Record<string, string>

export interface SelectedItem {
  item: EquipmentItem
  size: string
}

export const selectedItems = (equipment: EquipmentItem[], sel: Selection): SelectedItem[] =>
  equipment.filter((e) => e.id in sel).map((item) => ({ item, size: sel[item.id]! }))

export const dailyTotal = (items: SelectedItem[]) => items.reduce((sum, s) => sum + s.item.pricePerDay, 0)

/**
 * Count with the right plural: Romanian needs "de" from 20 up ("1 zi", "3 zile", "21 de zile").
 * `count(t, n, ['zi', 'zile'], ['day', 'days'])`
 */
export function count(
  t: { lang: 'ro' | 'en' },
  n: number,
  [roOne, roMany]: readonly [string, string],
  [enOne, enMany]: readonly [string, string],
) {
  if (t.lang === 'en') return `${n} ${n === 1 ? enOne : enMany}`
  if (n === 1) return `1 ${roOne}`
  const r = n % 100
  return n === 0 || (r >= 1 && r <= 19) ? `${n} ${roMany}` : `${n} de ${roMany}`
}

export const ITEMS = [['articol', 'articole'], ['item', 'items']] as const
export const DAYS = [['zi', 'zile'], ['day', 'days']] as const
