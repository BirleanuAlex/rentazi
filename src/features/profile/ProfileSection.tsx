import type { ReactNode } from 'react'
import { GlassCard } from '@/components/ui/GlassCard'

export function ProfileSection({
  icon,
  title,
  subtitle,
  children,
  delay = 0,
}: {
  icon: ReactNode
  title: string
  subtitle?: string
  children: ReactNode
  delay?: number
}) {
  return (
    <GlassCard
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30, delay }}
      className="p-5 sm:p-6"
    >
      <div className="mb-5 flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-xl bg-teal/10 text-teal">{icon}</span>
        <div>
          <h2 className="text-[17px] font-semibold tracking-tight">{title}</h2>
          {subtitle && <p className="text-[13px] text-muted">{subtitle}</p>}
        </div>
      </div>
      {children}
    </GlassCard>
  )
}

/** Label + control row for segmented choices. */
export function ChoiceRow({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="text-[15px] font-medium">{label}</div>
        {hint && <div className="text-[13px] text-muted">{hint}</div>}
      </div>
      {children}
    </div>
  )
}
