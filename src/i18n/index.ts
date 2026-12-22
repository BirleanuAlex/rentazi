import { useEffect, useMemo, useSyncExternalStore } from 'react'
import { useSession } from '@/store/session'
import type { Lang, Localized } from '@/types'

/**
 * Tiny i18n: Romanian is the main language, English the alternative.
 * Write both versions inline where the text is used: `t('Rezervă', 'Reserve')`.
 * Data that carries both languages (shop descriptions, labels) goes through `t.loc(x)`.
 */
export interface T {
  (ro: string, en: string): string
  lang: Lang
  loc: (l: Localized) => string
  /** Intl locale for dates and numbers. */
  locale: string
}

export const LOCALE: Record<Lang, string> = { ro: 'ro-RO', en: 'en-GB' }

export function makeT(lang: Lang): T {
  const t = ((ro: string, en: string) => (lang === 'ro' ? ro : en)) as T
  t.lang = lang
  t.loc = (l) => l[lang]
  t.locale = LOCALE[lang]
  return t
}

export function useT(): T {
  const lang = useSession((s) => s.lang)
  return useMemo(() => makeT(lang), [lang])
}

/** For code outside React (toasts fired from helpers, formatters). */
export const currentT = () => makeT(useSession.getState().lang)

/* ---------- theme ---------- */

const mq = () => window.matchMedia('(prefers-color-scheme: dark)')
const subscribe = (cb: () => void) => {
  const m = mq()
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}

/** The theme actually shown: the user's pick, or the OS setting when they haven't picked. */
export function useResolvedTheme(): 'light' | 'dark' {
  const pref = useSession((s) => s.theme)
  const systemDark = useSyncExternalStore(subscribe, () => mq().matches, () => false)
  return pref === 'system' ? (systemDark ? 'dark' : 'light') : pref
}

/** Flip between light and dark, starting from whatever is shown now. */
export function useThemeToggle() {
  const resolved = useResolvedTheme()
  const setTheme = useSession((s) => s.setTheme)
  return { resolved, toggle: () => setTheme(resolved === 'dark' ? 'light' : 'dark') }
}

/** Keeps <html> in step with theme and language. Mount once. */
export function useDocumentSync() {
  const theme = useResolvedTheme()
  const lang = useSession((s) => s.lang)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0a1426' : '#eef2f7')
  }, [theme])
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
}
