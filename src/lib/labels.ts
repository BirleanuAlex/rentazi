import type { EquipmentType, Localized, ReservationStatus, SkillLevel, UnitStatus } from '@/types'

const L = (ro: string, en: string): Localized => ({ ro, en })

/** Bilingual labels: show with `t.loc(TYPE_LABEL[type])`. */
export const TYPE_LABEL: Record<EquipmentType, Localized> = {
  skis: L('Schiuri', 'Skis'),
  snowboard: L('Snowboard', 'Snowboard'),
  boots: L('Clăpari / boots', 'Boots'),
  helmet: L('Cască', 'Helmet'),
  poles: L('Bețe', 'Poles'),
}

export const LEVEL_LABEL: Record<SkillLevel, Localized> = {
  beginner: L('Începător', 'Beginner'),
  intermediate: L('Intermediar', 'Intermediate'),
  advanced: L('Avansat', 'Advanced'),
}

export const STATUS_LABEL: Record<ReservationStatus, Localized> = {
  pending: L('În așteptare', 'Pending'),
  accepted: L('Acceptată', 'Accepted'),
  rejected: L('Refuzată', 'Declined'),
  picked_up: L('Ridicată', 'Picked up'),
  returned: L('Returnată', 'Returned'),
}

export const STATUS_TONE: Record<ReservationStatus, 'sunset' | 'teal' | 'red' | 'sky' | 'slate'> = {
  pending: 'sunset',
  accepted: 'teal',
  rejected: 'red',
  picked_up: 'sky',
  returned: 'slate',
}

export const UNIT_LABEL: Record<UnitStatus, Localized> = {
  available: L('Disponibil', 'Available'),
  reserved: L('Rezervat', 'Reserved'),
  rented: L('Închiriat', 'Rented out'),
  maintenance: L('În service', 'In service'),
}

export const UNIT_TONE: Record<UnitStatus, 'teal' | 'sunset' | 'sky' | 'slate'> = {
  available: 'teal',
  reserved: 'sunset',
  rented: 'sky',
  maintenance: 'slate',
}
