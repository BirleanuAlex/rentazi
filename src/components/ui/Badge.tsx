import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type Tone = 'teal' | 'sky' | 'sunset' | 'red' | 'slate' | 'navy'

const TONE: Record<Tone, string> = {
  teal: 'bg-teal/12 text-teal-600 dark:text-teal',
  sky: 'bg-sky/12 text-[#1a8cc0] dark:text-sky',
  sunset: 'bg-sunset/14 text-sunset-600 dark:text-sunset',
  red: 'bg-red-500/10 text-red-600 dark:text-red-400',
  slate: 'bg-slate/15 text-muted',
  navy: 'bg-navy text-white dark:bg-white dark:text-navy',
}

export function Badge({ tone = 'slate', dot, children, className }: { tone?: Tone; dot?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap', TONE[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium whitespace-nowrap transition-all active:scale-95',
        active
          ? 'border-transparent bg-navy text-white shadow-md dark:bg-white dark:text-navy'
          : 'border-line bg-field text-ink hover:bg-white/80 dark:hover:bg-white/10',
      )}
    >
      {children}
    </button>
  )
}
