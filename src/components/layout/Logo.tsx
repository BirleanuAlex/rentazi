import { cn } from '@/lib/utils'

export function Logo({ className, wordmark = true }: { className?: string; wordmark?: boolean }) {
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <img src="./logo-mark.png" alt="" className="h-7 w-auto" draggable={false} />
      {wordmark && (
        <span className="text-[17px] font-semibold tracking-tight">
          Renta<span className="text-sunset">Zi</span>
        </span>
      )}
    </span>
  )
}
