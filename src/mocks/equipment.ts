import type { EquipmentItem, EquipmentType, SkillLevel } from '@/types'

interface Template {
  key: string
  type: EquipmentType
  brand: string
  model: string
  level: SkillLevel
  sizes: string[]
  basePrice: number
}

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => String(from + i * step))

export const EQUIPMENT_TEMPLATES: Template[] = [
  { key: 'ski-exp', type: 'skis', brand: 'Rossignol', model: 'Experience 76', level: 'beginner', sizes: range(140, 170, 6), basePrice: 60 },
  { key: 'ski-redster', type: 'skis', brand: 'Atomic', model: 'Redster X5', level: 'intermediate', sizes: range(150, 175, 5), basePrice: 85 },
  { key: 'ski-shape', type: 'skis', brand: 'Head', model: 'Supershape e-Rally', level: 'advanced', sizes: range(156, 177, 7), basePrice: 120 },
  { key: 'ski-stance', type: 'skis', brand: 'Salomon', model: 'Stance 84', level: 'advanced', sizes: range(161, 177, 8), basePrice: 130 },
  { key: 'sb-ripcord', type: 'snowboard', brand: 'Burton', model: 'Ripcord', level: 'beginner', sizes: range(142, 162, 4), basePrice: 70 },
  { key: 'sb-custom', type: 'snowboard', brand: 'Burton', model: 'Custom', level: 'intermediate', sizes: range(150, 162, 2), basePrice: 100 },
  { key: 'sb-team', type: 'snowboard', brand: 'Nitro', model: 'Team Pro', level: 'advanced', sizes: range(152, 160, 2), basePrice: 115 },
  { key: 'boot-ski', type: 'boots', brand: 'Salomon', model: 'S/Pro ski boots', level: 'intermediate', sizes: range(36, 47, 1), basePrice: 35 },
  { key: 'boot-sb', type: 'boots', brand: 'Burton', model: 'Moto snowboard boots', level: 'beginner', sizes: range(36, 46, 1), basePrice: 30 },
  { key: 'helmet', type: 'helmet', brand: 'Smith', model: 'Mission MIPS', level: 'beginner', sizes: ['S', 'M', 'L'], basePrice: 20 },
  { key: 'poles', type: 'poles', brand: 'Leki', model: 'Neolite poles', level: 'beginner', sizes: range(105, 130, 5), basePrice: 10 },
]

export function buildCatalogue(
  shopId: string,
  keys: string[],
  priceFactor: number,
): EquipmentItem[] {
  return EQUIPMENT_TEMPLATES.filter((t) => keys.includes(t.key)).map((t, i) => ({
    id: `${shopId}-${t.key}`,
    shopId,
    type: t.type,
    brand: t.brand,
    model: t.model,
    level: t.level,
    sizes: t.sizes,
    pricePerDay: Math.round((t.basePrice * priceFactor) / 5) * 5,
    unitsPerSize: t.type === 'helmet' || t.type === 'poles' ? 6 : 2 + ((i + shopId.length) % 2),
  }))
}
