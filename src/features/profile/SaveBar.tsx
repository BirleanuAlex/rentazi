import { AnimatePresence, motion } from 'framer-motion'
import { Button } from '@/components/ui/Button'
import { useT } from '@/i18n'

export function SaveBar({
  open,
  invalid,
  saving,
  onSave,
  onDiscard,
}: {
  open: boolean
  invalid: boolean
  saving: boolean
  onSave: () => void
  onDiscard: () => void
}) {
  const t = useT()
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ y: 40, opacity: 0, scale: 0.97 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 30, opacity: 0, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          className="fixed inset-x-0 bottom-24 z-40 flex justify-center px-4 sm:bottom-6"
        >
          <div className="glass-strong sheen flex w-full max-w-lg items-center gap-3 rounded-full py-2 pr-2 pl-5">
            <span className="flex min-w-0 flex-1 items-center gap-2 text-sm">
              <span className={invalid ? 'size-2 rounded-full bg-red-500' : 'size-2 animate-pulse rounded-full bg-sunset'} />
              <span className="truncate">{invalid ? t('Corectează câmpurile marcate', 'Fix the highlighted fields') : t('Modificări nesalvate', 'Unsaved changes')}</span>
            </span>
            <Button variant="ghost" size="sm" onClick={onDiscard} disabled={saving}>
              {t('Renunță', 'Discard')}
            </Button>
            <Button size="sm" onClick={onSave} loading={saving} disabled={invalid}>
              {t('Salvează', 'Save')}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
