import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { SEED_RESERVATIONS } from '@/mocks/reservations'
import type { Reservation } from '@/types'

/**
 * Stand-in for the backend database. Only src/api talks to it; components read through
 * the API layer. `version` bumps on every write so views can refetch.
 */
interface DbState {
  reservations: Reservation[]
  version: number
  insert: (r: Reservation) => void
  patch: (id: string, p: Partial<Reservation>) => void
  reset: () => void
}

export const useDb = create<DbState>()(
  persist(
    (set) => ({
      reservations: SEED_RESERVATIONS,
      version: 0,
      insert: (r) => set((s) => ({ reservations: [r, ...s.reservations], version: s.version + 1 })),
      patch: (id, p) =>
        set((s) => ({
          reservations: s.reservations.map((r) => (r.id === id ? { ...r, ...p } : r)),
          version: s.version + 1,
        })),
      reset: () => set((s) => ({ reservations: SEED_RESERVATIONS, version: s.version + 1 })),
    }),
    { name: 'rentazi-db', version: 1 },
  ),
)
