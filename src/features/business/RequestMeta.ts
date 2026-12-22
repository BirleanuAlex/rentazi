import type { T } from '@/i18n'
import { isoDate } from '@/lib/utils'
import type { Reservation } from '@/types'

export const todayIso = () => isoDate(new Date())

/** Created in the last 24 hours. */
export const isNew = (r: Reservation) => Date.now() - new Date(r.createdAt).getTime() < 86_400_000

/**
 * Romanian count with the right noun form: "1 cerere", "3 cereri", "20 de cereri".
 * Numbers from 20 up take "de", except when the last two digits are 01–19 ("101 cereri").
 */
export function roCount(n: number, one: string, many: string) {
  if (n === 1) return `1 ${one}`
  const rest = Math.abs(n) % 100
  const de = n >= 20 && (rest === 0 || rest >= 20)
  return `${n} ${de ? 'de ' : ''}${many}`
}

/** Count in the current language: `count(t, n, ['cerere', 'cereri'], ['request', 'requests'])`. */
export function count(t: T, n: number, ro: [string, string], en: [string, string]) {
  return t.lang === 'ro' ? roCount(n, ro[0], ro[1]) : `${n} ${n === 1 ? en[0] : en[1]}`
}

export function timeAgo(iso: string, t: T) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000))
  if (mins < 1) return t('chiar acum', 'just now')
  if (mins < 60) return t(`acum ${roCount(mins, 'minut', 'minute')}`, `${mins} min ago`)
  const h = Math.round(mins / 60)
  if (h < 24) return t(`acum ${roCount(h, 'oră', 'ore')}`, `${h}h ago`)
  const d = Math.round(h / 24)
  return d === 1 ? t('ieri', 'yesterday') : t(`acum ${roCount(d, 'zi', 'zile')}`, `${d} days ago`)
}

/** "Azi", "Mâine" or nothing, relative to the start date. */
export function startHint(r: Reservation, t: T) {
  if (r.startDate === todayIso()) return t('Azi', 'Today')
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  if (r.startDate === isoDate(tomorrow)) return t('Mâine', 'Tomorrow')
  return null
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

export const matchesQuery = (r: Reservation, q: string) => !q.trim() || norm(r.customer.name).includes(norm(q.trim()))
