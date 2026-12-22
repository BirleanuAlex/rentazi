import { HardHat, Footprints, Snowflake, Mountain, Minus } from 'lucide-react'
import type { EquipmentType } from '@/types'

const ICONS = { skis: Mountain, snowboard: Snowflake, boots: Footprints, helmet: HardHat, poles: Minus }

export function EquipmentIcon({ type, className }: { type: EquipmentType; className?: string }) {
  const Icon = ICONS[type]
  return <Icon className={className} />
}
