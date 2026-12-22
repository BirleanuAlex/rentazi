import { motion } from 'framer-motion'
import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface Props<T extends string> {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: ReactNode }[]
  size?: 'sm' | 'md'
  className?: string
}

/** iOS-style segmented control with a sliding glass thumb. */
export function Segmented<T extends string>({ value, onChange, options, size = 'md', className }: Props<T>) {
  const id = useId()
  return (
    <div className={cn('inline-flex rounded-full bg-black/[0.05] p-1 dark:bg-white/[0.07]', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            'relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap transition-colors',
            size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-9 px-4 text-sm',
            value === o.value ? 'text-ink' : 'text-muted hover:text-ink',
          )}
        >
          {value === o.value && (
            <motion.span
              layoutId={id}
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_rgba(20,35,63,0.12)] dark:bg-white/15"
            />
          )}
          <span className="relative flex items-center gap-1.5">{o.label}</span>
        </button>
      ))}
    </div>
  )
}
