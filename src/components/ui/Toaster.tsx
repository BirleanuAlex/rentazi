import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Info, XCircle } from 'lucide-react'
import { useToasts } from '@/store/toast'

export function Toaster() {
  const { toasts, dismiss } = useToasts()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon = t.tone === 'error' ? XCircle : t.tone === 'info' ? Info : CheckCircle2
          return (
            <motion.button
              key={t.id}
              layout
              onClick={() => dismiss(t.id)}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="glass-strong pointer-events-auto flex max-w-md cursor-pointer items-start gap-3 rounded-2xl px-4 py-3 text-left"
            >
              <Icon className={t.tone === 'error' ? 'mt-0.5 size-5 text-red-500' : 'mt-0.5 size-5 text-teal'} />
              <span>
                <span className="block text-sm font-semibold">{t.title}</span>
                {t.description && <span className="block text-[13px] text-muted">{t.description}</span>}
              </span>
            </motion.button>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
