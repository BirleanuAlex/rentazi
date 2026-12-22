export type EquipmentType = 'skis' | 'snowboard' | 'boots' | 'helmet' | 'poles'
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced'
export type Stance = 'regular' | 'goofy'
export type Role = 'skier' | 'business'
export type ThemePref = 'system' | 'light' | 'dark'

export interface EquipmentItem {
  id: string
  shopId: string
  type: EquipmentType
  brand: string
  model: string
  level: SkillLevel
  sizes: string[]
  pricePerDay: number
  /** Units per size. */
  unitsPerSize: number
}

export type Lang = 'ro' | 'en'
/** A piece of text in both languages. Use `t.loc(x)` from useT() to show it. */
export interface Localized {
  ro: string
  en: string
}

/** Real rental shops (name, address and Google Maps link are real; catalogue and prices are sample data). */
export interface Shop {
  id: string
  name: string
  resort: string
  town: string
  address: string
  /** Approximate pin position, placed by hand from the address. */
  lat: number
  lng: number
  /** The shop's Google Maps link, as given by the RentaZi team. */
  mapsUrl: string
  /** Whether the place is also a ski & snowboard school. */
  school: boolean
  description: Localized
  /** Hue used to tint the shop's illustration. */
  hue: number
  tags: Localized[]
  equipment: EquipmentItem[]
}

export interface ShopSummary extends Omit<Shop, 'equipment'> {
  priceFrom: number
  types: EquipmentType[]
  distanceKm: number
}

export interface UserProfile {
  name: string
  email: string
  phone: string
  age: number
  heightCm: number
  weightKg: number
  shoeSizeEu: number
  skillLevel: SkillLevel
  stance: Stance
  preferred: 'skis' | 'snowboard'
}

export type ReservationStatus = 'pending' | 'accepted' | 'rejected' | 'picked_up' | 'returned'

export interface ReservationItem {
  equipmentId: string
  type: EquipmentType
  name: string
  size: string
  pricePerDay: number
}

export interface Reservation {
  id: string
  shopId: string
  shopName: string
  customer: Pick<
    UserProfile,
    'name' | 'email' | 'phone' | 'age' | 'heightCm' | 'weightKg' | 'shoeSizeEu' | 'skillLevel' | 'stance'
  >
  items: ReservationItem[]
  startDate: string
  endDate: string
  pickupTime: string
  note: string
  status: ReservationStatus
  createdAt: string
  total: number
}

export type UnitStatus = 'available' | 'reserved' | 'rented' | 'maintenance'

export interface InventoryUnit {
  id: string
  equipmentId: string
  type: EquipmentType
  name: string
  code: string
  size: string
  status: UnitStatus
  customerName?: string
  until?: string
  reservationId?: string
}

export interface ShopSearchParams {
  query?: string
  types?: EquipmentType[]
  level?: SkillLevel | 'any'
  maxPrice?: number
}
