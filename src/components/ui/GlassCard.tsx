import { motion, type HTMLMotionProps } from 'framer-motion'
import { cn } from '@/lib/utils'

interface Props extends HTMLMotionProps<'div'> {
  strong?: boolean
  interactive?: boolean
}

export function GlassCard({ className, strong, interactive, ...props }: Props) {
  return (
    <motion.div
      className={cn(
        strong ? 'glass-strong' : 'glass',
        'sheen rounded-[26px]',
        interactive && 'cursor-pointer transition-shadow duration-300 hover:shadow-xl',
        className,
      )}
      {...props}
    />
  )
}
