import { SHOPS } from '@/mocks/shops'
import { buildInventory } from '@/lib/inventory'
import { delay, rentalDays } from '@/lib/utils'
import { useDb } from '@/store/db'
import type { InventoryUnit, Reservation, ReservationStatus } from '@/types'

const db = () => useDb.getState()
const byNewest = (a: Reservation, b: Reservation) => b.createdAt.localeCompare(a.createdAt)

export type NewReservation = Omit<Reservation, 'id' | 'status' | 'createdAt' | 'total' | 'shopName'>

/** POST /api/reservations */
export async function createReservation(input: NewReservation): Promise<Reservation> {
  await delay(700)
  const days = rentalDays(input.startDate, input.endDate)
  const r: Reservation = {
    ...input,
    id: 'r-' + Math.random().toString(36).slice(2, 8),
    shopName: SHOPS.find((s) => s.id === input.shopId)?.name ?? '',
    status: 'pending',
    createdAt: new Date().toISOString(),
    total: input.items.reduce((sum, i) => sum + i.pricePerDay * days, 0),
  }
  db().insert(r)
  return r
}

/** GET /api/me/reservations */
export async function listMyReservations(email: string): Promise<Reservation[]> {
  await delay(250)
  return db()
    .reservations.filter((r) => r.customer.email === email)
    .sort(byNewest)
}

/** GET /api/business/reservations */
export async function listShopReservations(shopId: string): Promise<Reservation[]> {
  await delay(250)
  return db()
    .reservations.filter((r) => r.shopId === shopId)
    .sort(byNewest)
}

/** PATCH /api/reservations/:id */
export async function updateReservationStatus(id: string, status: ReservationStatus) {
  await delay(400)
  db().patch(id, { status })
}

/** GET /api/business/inventory */
export async function listInventory(shopId: string): Promise<InventoryUnit[]> {
  await delay(250)
  const shop = SHOPS.find((s) => s.id === shopId)
  if (!shop) return []
  return buildInventory(shop, db().reservations)
}

/** Demo helper: restore seed data. */
export function resetDemoData() {
  db().reset()
}
