import { motion } from 'framer-motion'
import { Moon, Sun } from 'lucide-react'
import { useT, useThemeToggle } from '@/i18n'
import { cn } from '@/lib/utils'
import { useSession } from '@/store/session'
import type { Lang } from '@/types'

/** RO / EN pill. */
export function LangSwitch({ className }: { className?: string }) {
  const lang = useSession((s) => s.lang)
  const setLang = useSession((s) => s.setLang)
  const t = useT()
  return (
    <div
      role="group"
      aria-label={t('Limba', 'Language')}
      className={cn('relative inline-flex h-9 items-center rounded-full bg-black/[0.05] p-1 dark:bg-white/[0.08]', className)}
    >
      {(['ro', 'en'] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={cn(
            'relative h-7 w-9 cursor-pointer rounded-full text-xs font-semibold tracking-wide uppercase transition-colors',
            lang === l ? 'text-ink' : 'text-muted hover:text-ink',
          )}
        >
          {lang === l && (
            <motion.span
              layoutId="lang-thumb"
              className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_rgba(20,35,63,0.12)] dark:bg-white/15"
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            />
          )}
          <span className="relative">{l}</span>
        </button>
      ))}
    </div>
  )
}

/** Light/dark switch. Starts from the system setting; a click pins the opposite of what is shown. */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolved, toggle } = useThemeToggle()
  const t = useT()
  const label = resolved === 'dark' ? t('Mod luminos', 'Light mode') : t('Mod întunecat', 'Dark mode')
  return (
    <button
      type="button"
      onClick={toggle}
      title={label}
      aria-label={label}
      className={cn(
        'grid size-10 cursor-pointer place-items-center rounded-full text-muted transition hover:bg-black/5 hover:text-ink dark:hover:bg-white/10',
        className,
      )}
    >
      <motion.span key={resolved} initial={{ rotate: -40, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 0.25 }}>
        {resolved === 'dark' ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
      </motion.span>
    </button>
  )
}
