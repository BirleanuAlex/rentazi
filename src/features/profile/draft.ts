import type { T } from '@/i18n'
import type { Localized, UserProfile } from '@/types'

const L = (ro: string, en: string): Localized => ({ ro, en })

export const NUMERIC = {
  age: { min: 4, max: 99, unit: L('ani', 'yrs'), label: L('Vârstă', 'Age') },
  heightCm: { min: 90, max: 220, unit: L('cm', 'cm'), label: L('Înălțime', 'Height') },
  weightKg: { min: 15, max: 160, unit: L('kg', 'kg'), label: L('Greutate', 'Weight') },
  shoeSizeEu: { min: 25, max: 50, unit: L('EU', 'EU'), label: L('Mărime încălțăminte', 'Shoe size') },
} as const

export type NumericKey = keyof typeof NUMERIC

/** Editable copy of the profile: numeric fields stay strings while typing. */
export type ProfileDraft = Omit<UserProfile, NumericKey> & Record<NumericKey, string>

export const toDraft = (p: UserProfile): ProfileDraft => ({
  ...p,
  age: String(p.age),
  heightCm: String(p.heightCm),
  weightKg: String(p.weightKg),
  shoeSizeEu: String(p.shoeSizeEu),
})

export function fieldError(key: NumericKey, raw: string, t?: T): string | null {
  const { min, max } = NUMERIC[key]
  const tr = (ro: string, en: string) => (t ? t(ro, en) : en)
  if (raw.trim() === '') return tr('Obligatoriu', 'Required')
  const n = Number(raw)
  if (!Number.isFinite(n)) return tr('Introdu un număr', 'Not a number')
  if (n < min || n > max) return tr(`Între ${min} și ${max}`, `${min}–${max}`)
  return null
}

/** Resolve the draft to a profile, falling back to saved values for invalid numbers. */
export function resolveDraft(d: ProfileDraft, saved: UserProfile): UserProfile {
  const num = (k: NumericKey) => (fieldError(k, d[k]) ? saved[k] : Number(d[k]))
  return { ...d, age: num('age'), heightCm: num('heightCm'), weightKg: num('weightKg'), shoeSizeEu: num('shoeSizeEu') }
}

export function isDirty(d: ProfileDraft, saved: UserProfile) {
  const s = toDraft(saved)
  return (Object.keys(s) as (keyof ProfileDraft)[]).some((k) => String(d[k]).trim() !== String(s[k]))
}

export function draftErrors(d: ProfileDraft, t: T) {
  const errs: Partial<Record<NumericKey, string>> = {}
  for (const k of Object.keys(NUMERIC) as NumericKey[]) {
    const e = fieldError(k, d[k], t)
    if (e) errs[k] = e
  }
  if (!d.name.trim()) (errs as Record<string, string>).name = t('Obligatoriu', 'Required')
  if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) (errs as Record<string, string>).email = t('Adresă de e-mail invalidă', 'Invalid email')
  return errs as Partial<Record<NumericKey | 'name' | 'email', string>>
}
