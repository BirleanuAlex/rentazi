import { SHOPS, USER_LOCATION } from '@/mocks/shops'
import { delay, distanceKm } from '@/lib/utils'
import type { Shop, ShopSearchParams, ShopSummary } from '@/types'

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

function summarize(shop: Shop): ShopSummary {
  const { equipment, ...rest } = shop
  return {
    ...rest,
    priceFrom: Math.min(...equipment.filter((e) => e.type === 'skis' || e.type === 'snowboard').map((e) => e.pricePerDay)),
    types: [...new Set(equipment.map((e) => e.type))],
    distanceKm: Math.round(distanceKm(USER_LOCATION, shop)),
  }
}

/** GET /api/shops?query=&types=&level=&maxPrice= */
export async function listShops(params: ShopSearchParams = {}): Promise<ShopSummary[]> {
  await delay(300)
  const q = norm(params.query?.trim() ?? '')
  return SHOPS.filter((s) => {
    if (q && ![s.name, s.resort, s.town].some((f) => norm(f).includes(q))) return false
    if (params.types?.length && !params.types.every((t) => s.equipment.some((e) => e.type === t)))
      return false
    if (params.level && params.level !== 'any' && !s.equipment.some((e) => e.level === params.level))
      return false
    return true
  })
    .map(summarize)
    .filter((s) => !params.maxPrice || s.priceFrom <= params.maxPrice)
    .sort((a, b) => a.distanceKm - b.distanceKm)
}

/** GET /api/shops/:id */
export async function getShop(id: string): Promise<Shop> {
  await delay(250)
  const shop = SHOPS.find((s) => s.id === id)
  if (!shop) throw new Error('Shop not found')
  return shop
}

/** Synchronous lookup for places that only need a name (no network in the real app either). */
export const shopName = (id: string) => SHOPS.find((s) => s.id === id)?.name ?? id
