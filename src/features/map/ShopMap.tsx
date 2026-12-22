import type { ShopSummary } from '@/types'
import { DemoShopMap } from './DemoShopMap'
import { GoogleShopMap } from './GoogleShopMap'

/** Contract shared by the Explore page and the map. */
export interface ShopMapProps {
  shops: ShopSummary[]
  selectedId: string | null
  hoveredId: string | null
  onSelect: (id: string | null) => void
  onHover?: (id: string | null) => void
  className?: string
}

const API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim()

/**
 * Live Google map when `VITE_GOOGLE_MAPS_API_KEY` is set, otherwise a fully
 * self-contained stylised map of the Carpathian resorts. Fills its parent.
 */
export function ShopMap(props: ShopMapProps) {
  return API_KEY ? <GoogleShopMap apiKey={API_KEY} {...props} /> : <DemoShopMap {...props} />
}
