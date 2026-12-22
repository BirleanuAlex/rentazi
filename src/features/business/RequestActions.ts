import { useCallback, useEffect, useMemo, useState } from 'react'
import { updateReservationStatus } from '@/api/reservations'
import { currentT, type T } from '@/i18n'
import { toast } from '@/store/toast'
import type { Localized, Reservation, ReservationStatus } from '@/types'

const TOAST: Partial<Record<ReservationStatus, (t: T, name: string) => { title: string; description: string }>> = {
  accepted: (t, n) => ({
    title: t('Cerere acceptată', 'Request accepted'),
    description: t(`Am trimis confirmarea către ${n}. Echipamentul e pus deoparte.`, `${n} has been notified. Gear is on hold.`),
  }),
  rejected: (t, n) => ({
    title: t('Cerere refuzată', 'Request declined'),
    description: t(`Am trimis vestea către ${n}: cererea nu poate fi onorată.`, `We let ${n} know it couldn't be fulfilled.`),
  }),
  picked_up: (t, n) => ({
    title: t('Marcat ca ridicat', 'Marked as picked up'),
    description: t(`${n} e pe pârtie acum. Zi frumoasă!`, `${n} is out on the slopes. Enjoy the day!`),
  }),
  returned: (t, n) => ({
    title: t('Marcat ca returnat', 'Marked as returned'),
    description: t(`Echipamentul returnat de ${n} este din nou în stoc.`, `${n}'s gear is back in stock.`),
  }),
}

/** Next step for a request, if any. */
export const NEXT_ACTION: Partial<Record<ReservationStatus, { to: ReservationStatus; label: Localized }>> = {
  accepted: { to: 'picked_up', label: { ro: 'Marchează ca ridicat', en: 'Mark as picked up' } },
  picked_up: { to: 'returned', label: { ro: 'Marchează ca returnat', en: 'Mark as returned' } },
}

/**
 * Status changes with optimistic updates, so cards glide to their new column
 * immediately after the PATCH resolves (before the refetch lands).
 */
export function useRequestActions(data: Reservation[] | undefined) {
  const [busy, setBusy] = useState<Record<string, ReservationStatus>>({})
  const [overrides, setOverrides] = useState<Record<string, ReservationStatus>>({})

  // Fresh server data is the source of truth again.
  useEffect(() => setOverrides({}), [data])

  const requests = useMemo(
    () => (data ?? []).map((r) => (overrides[r.id] ? { ...r, status: overrides[r.id]! } : r)),
    [data, overrides],
  )

  const run = useCallback(async (r: Reservation, status: ReservationStatus) => {
    setBusy((b) => ({ ...b, [r.id]: status }))
    const t = currentT()
    try {
      await updateReservationStatus(r.id, status)
      setOverrides((o) => ({ ...o, [r.id]: status }))
      const first = r.customer.name.split(' ')[0] ?? r.customer.name
      const msg = TOAST[status]?.(t, first)
      if (msg) toast({ ...msg, tone: status === 'rejected' ? 'info' : 'success' })
    } catch {
      toast({ title: t('Ceva n-a mers', 'Something went wrong'), description: t('Te rugăm să încerci din nou.', 'Please try again.'), tone: 'error' })
    } finally {
      setBusy(({ [r.id]: _, ...rest }) => rest)
    }
  }, [])

  return { requests, busy, run }
}

export type RequestActions = ReturnType<typeof useRequestActions>
