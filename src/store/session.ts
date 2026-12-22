import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Lang, Role, ThemePref, UserProfile } from '@/types'

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Maria Ionescu',
  email: 'maria.ionescu@example.com',
  phone: '+40 722 123 456',
  age: 31,
  heightCm: 168,
  weightKg: 60,
  shoeSizeEu: 39,
  skillLevel: 'intermediate',
  stance: 'regular',
  preferred: 'skis',
}

export const DEFAULT_BUSINESS_SHOP = 'interski-poiana'

interface SessionState {
  role: Role | null
  businessShopId: string
  profile: UserProfile
  /** 'system' follows the OS setting until the user picks light or dark. */
  theme: ThemePref
  lang: Lang
  signIn: (role: Role, shopId?: string) => void
  signOut: () => void
  updateProfile: (p: Partial<UserProfile>) => void
  setTheme: (t: ThemePref) => void
  setLang: (l: Lang) => void
}

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      role: null,
      businessShopId: DEFAULT_BUSINESS_SHOP,
      profile: DEFAULT_PROFILE,
      theme: 'system',
      lang: 'ro',
      signIn: (role, shopId) => set((s) => ({ role, businessShopId: shopId ?? s.businessShopId })),
      signOut: () => set({ role: null }),
      updateProfile: (p) => set((s) => ({ profile: { ...s.profile, ...p } })),
      setTheme: (theme) => set({ theme }),
      setLang: (lang) => set({ lang }),
    }),
    {
      name: 'rentazi-session',
      version: 2,
      // v1 stored a fixed theme and a shop id from the old sample list.
      migrate: (old) => ({ ...(old as object), theme: 'system', lang: 'ro', businessShopId: DEFAULT_BUSINESS_SHOP }) as SessionState,
    },
  ),
)
