import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { cn, initials } from '@/lib/utils'

export function Avatar({ name, size = 40, className }: { name: string; size?: number; className?: string }) {
  const hue = [...name].reduce((h, ch) => h + ch.charCodeAt(0), 0) % 360
  return (
    <span
      className={cn('grid shrink-0 place-items-center rounded-full font-semibold text-white ring-2 ring-white/60 dark:ring-white/10', className)}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${(hue + 40) % 360} 75% 45%))`,
      }}
    >
      {initials(name)}
    </span>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-2xl bg-black/[0.06] dark:bg-white/[0.06]', className)} />
}

export function EmptyState({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center px-6 py-14 text-center"
    >
      <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-teal/10 text-teal">{icon}</div>
      <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
      {children && <p className="mt-1 max-w-sm text-sm text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </motion.div>
  )
}

export function PageHeader({ eyebrow, title, children, actions }: { eyebrow?: ReactNode; title: ReactNode; children?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 text-[13px] font-medium tracking-wide text-teal uppercase">{eyebrow}</p>}
        <h1 className="text-3xl font-semibold tracking-tight sm:text-[40px] sm:leading-[1.1]">{title}</h1>
        {children && <p className="mt-2 max-w-xl text-[15px] text-muted">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Stat({ label, value, hint, tone = 'teal', icon }: { label: string; value: ReactNode; hint?: ReactNode; tone?: 'teal' | 'sky' | 'sunset' | 'navy'; icon?: ReactNode }) {
  const color = { teal: 'text-teal bg-teal/10', sky: 'text-sky bg-sky/10', sunset: 'text-sunset bg-sunset/12', navy: 'text-navy bg-navy/8 dark:text-white dark:bg-white/10' }[tone]
  return (
    <div className="glass sheen rounded-[22px] p-4">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-muted">{label}</span>
        {icon && <span className={cn('grid size-8 place-items-center rounded-xl', color)}>{icon}</span>}
      </div>
      <div className="mt-2 text-[28px] font-semibold tracking-tight">{value}</div>
      {hint && <div className="text-xs text-muted">{hint}</div>}
    </div>
  )
}
