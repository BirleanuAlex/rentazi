import type { InventoryUnit, Reservation, Shop, UnitStatus } from '@/types'

const WALK_INS = ['Walk-in · D. Rusu', 'Walk-in · L. Matei', 'Walk-in · S. Nistor', 'Ski school group']

/**
 * Builds a per-unit view of a shop's fleet. Accepted and picked-up reservations claim
 * units, the rest gets a deterministic mix of walk-in rentals and service, so the demo
 * stays consistent with whatever the requests board shows.
 */
export function buildInventory(shop: Shop, reservations: Reservation[]): InventoryUnit[] {
  const units: InventoryUnit[] = []
  let n = 0
  for (const eq of shop.equipment) {
    eq.sizes.forEach((size) => {
      for (let k = 0; k < eq.unitsPerSize; k++) {
        n++
        const roll = (n * 37 + k * 11) % 23
        let status: UnitStatus = 'available'
        let customerName: string | undefined
        let until: string | undefined
        if (roll === 3 || roll === 15) {
          status = 'rented'
          customerName = WALK_INS[n % WALK_INS.length]
          until = '2026-12-2' + (3 + (n % 5))
        } else if (roll === 7) {
          status = 'maintenance'
        }
        units.push({
          id: `${eq.id}-${size}-${k}`,
          equipmentId: eq.id,
          type: eq.type,
          name: `${eq.brand} ${eq.model}`,
          code: `${eq.type.slice(0, 2).toUpperCase()}-${String(n).padStart(3, '0')}`,
          size,
          status,
          customerName,
          until,
        })
      }
    })
  }

  const active = reservations.filter(
    (r) => r.shopId === shop.id && (r.status === 'accepted' || r.status === 'picked_up'),
  )
  for (const r of active) {
    for (const item of r.items) {
      const pool = units.filter((u) => u.equipmentId === item.equipmentId && u.status === 'available')
      const unit = pool.find((u) => u.size === item.size) ?? pool[0]
      if (!unit) continue
      unit.status = r.status === 'picked_up' ? 'rented' : 'reserved'
      unit.customerName = r.customer.name
      unit.until = r.status === 'picked_up' ? r.endDate : r.startDate
      unit.reservationId = r.id
    }
  }
  return units
}
