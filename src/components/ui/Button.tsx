import { motion, type HTMLMotionProps } from 'framer-motion'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type Variant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

const VARIANT: Record<Variant, string> = {
  primary:
    'text-white bg-gradient-to-b from-[#19b8ac] to-teal-600 shadow-[0_8px_20px_-8px_rgba(18,168,157,0.7),inset_0_1px_0_rgba(255,255,255,0.35)] hover:brightness-105',
  accent:
    'text-white bg-gradient-to-b from-[#ff9a3c] to-sunset-600 shadow-[0_8px_20px_-8px_rgba(247,131,31,0.75),inset_0_1px_0_rgba(255,255,255,0.4)] hover:brightness-105',
  secondary: 'glass text-ink hover:bg-white/70 dark:hover:bg-white/10',
  ghost: 'text-ink hover:bg-black/5 dark:hover:bg-white/10',
  danger: 'text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/15',
}

const SIZE: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-[13px] gap-1.5',
  md: 'h-11 px-5 text-sm gap-2',
  lg: 'h-13 px-7 text-[15px] gap-2.5',
}

interface Props extends HTMLMotionProps<'button'> {
  variant?: Variant
  size?: Size
  loading?: boolean
}

export function Button({ variant = 'primary', size = 'md', loading, className, children, disabled, ...props }: Props) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      disabled={disabled || loading}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full font-medium tracking-tight whitespace-nowrap transition-[filter,background-color] select-none disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT[variant],
        SIZE[size],
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" />}
      {children as React.ReactNode}
    </motion.button>
  )
}
