import { clsx, type ClassValue } from 'clsx'
import { LOCALE } from '@/i18n'
import { useSession } from '@/store/session'

export const cn = (...inputs: ClassValue[]) => clsx(inputs)

export const formatLei = (n: number) => `${n.toLocaleString('ro-RO')} lei`

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/** Inclusive number of rental days between two ISO dates. */
export function rentalDays(start: string, end: string) {
  if (!start || !end) return 0
  const ms = new Date(end + 'T00:00:00').getTime() - new Date(start + 'T00:00:00').getTime()
  return Math.max(0, Math.round(ms / 86_400_000) + 1)
}

/** Short date in the current UI language, e.g. "26 dec." / "26 Dec". */
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat(LOCALE[useSession.getState().lang], { day: 'numeric', month: 'short' }).format(
    new Date(iso.length === 10 ? iso + 'T00:00:00' : iso),
  )
export const formatRange = (a: string, b: string) => (a === b ? formatDate(a) : `${formatDate(a)} – ${formatDate(b)}`)

export const isoDate = (d: Date) => {
  const off = d.getTimezoneOffset()
  return new Date(d.getTime() - off * 60_000).toISOString().slice(0, 10)
}
export const addDays = (iso: string, n: number) => {
  const d = new Date(iso + 'T00:00:00')
  d.setDate(d.getDate() + n)
  return isoDate(d)
}

export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')

export const delay = (ms = 350) => new Promise<void>((r) => setTimeout(r, ms))
