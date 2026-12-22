import type { EquipmentItem, UserProfile } from '@/types'

/** Rule-of-thumb sizing, good enough for a demo and a first suggestion in the shop. */
export function recommendSkiLength(p: Pick<UserProfile, 'heightCm' | 'weightKg' | 'skillLevel'>) {
  const offset = { beginner: -15, intermediate: -8, advanced: -3 }[p.skillLevel]
  const bmi = p.weightKg / (p.heightCm / 100) ** 2
  const weightAdj = bmi > 27 ? 5 : bmi < 19 ? -5 : 0
  return Math.round(p.heightCm + offset + weightAdj)
}

export function recommendBoardLength(p: Pick<UserProfile, 'heightCm' | 'weightKg' | 'skillLevel'>) {
  const base = p.heightCm * 0.88
  const levelAdj = { beginner: -3, intermediate: 0, advanced: 2 }[p.skillLevel]
  const weightAdj = p.weightKg > 85 ? 3 : p.weightKg < 55 ? -3 : 0
  return Math.round(base + levelAdj + weightAdj)
}

/** Mondopoint (cm) from EU shoe size. */
export const mondopoint = (eu: number) => Math.round((eu * 2) / 3 - 1) / 1

export function recommendHelmet(heightCm: number) {
  return heightCm < 162 ? 'S' : heightCm < 182 ? 'M' : 'L'
}

export function recommendPole(heightCm: number) {
  return Math.round((heightCm * 0.68) / 5) * 5
}

/** Pick the catalogue size closest to what the profile suggests. */
export function recommendedSize(item: Pick<EquipmentItem, 'type' | 'sizes'>, p: UserProfile): string {
  const nearest = (target: number) =>
    item.sizes.reduce((best, s) => (Math.abs(+s - target) < Math.abs(+best - target) ? s : best), item.sizes[0]!)
  switch (item.type) {
    case 'skis':
      return nearest(recommendSkiLength(p))
    case 'snowboard':
      return nearest(recommendBoardLength(p))
    case 'boots':
      return nearest(p.shoeSizeEu)
    case 'poles':
      return nearest(recommendPole(p.heightCm))
    case 'helmet': {
      const h = recommendHelmet(p.heightCm)
      return item.sizes.includes(h) ? h : item.sizes[0]!
    }
  }
}
