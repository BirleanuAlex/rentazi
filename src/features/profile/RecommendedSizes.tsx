import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { GlassCard } from '@/components/ui/GlassCard'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { LEVEL_LABEL } from '@/lib/labels'
import { useT } from '@/i18n'
import { mondopoint, recommendBoardLength, recommendHelmet, recommendPole, recommendSkiLength } from '@/lib/sizing'
import { cn } from '@/lib/utils'
import type { UserProfile } from '@/types'

function Row({ icon, label, value, sub, highlight }: { icon: ReactNode; label: string; value: ReactNode; sub?: ReactNode; highlight?: boolean }) {
  return (
    <div className={cn('flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors', highlight && 'bg-teal/[0.08]')}>
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-black/[0.04] text-muted dark:bg-white/[0.06]">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{label}</span>
        {sub && <span className="block text-xs text-muted">{sub}</span>}
      </span>
      <motion.span
        key={String(value)}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[17px] font-semibold tracking-tight tabular-nums"
      >
        {value}
      </motion.span>
    </div>
  )
}

/** Person vs. gear height comparison. */
function Silhouette({ heightCm, gearCm, gear }: { heightCm: number; gearCm: number; gear: 'skis' | 'snowboard' }) {
  const t = useT()
  const max = 220
  const pct = (v: number) => `${Math.min(100, (v / max) * 100)}%`
  return (
    <div className="flex h-44 items-end justify-center gap-6 rounded-2xl bg-gradient-to-b from-sky/[0.06] to-teal/[0.08] px-6 pt-4 pb-3">
      <div className="flex h-full flex-col items-center">
        <div className="flex min-h-0 flex-1 items-end">
        <motion.div layout className="flex flex-col items-center" style={{ height: pct(heightCm) }} transition={{ type: 'spring', stiffness: 200, damping: 26 }}>
          <span className="mb-1 text-[11px] font-medium text-muted tabular-nums">{heightCm}</span>
          <svg viewBox="0 0 40 120" preserveAspectRatio="none" className="w-7 flex-1 text-navy/70 dark:text-white/70">
            <circle cx="20" cy="10" r="9" fill="currentColor" />
            <path d="M8 24 Q20 20 32 24 L30 70 L26 70 L25 118 L21 118 L20 76 L19 118 L15 118 L14 70 L10 70Z" fill="currentColor" />
          </svg>
        </motion.div>
        </div>
        <span className="mt-1 text-[11px] text-muted">{t('Tu', 'You')}</span>
      </div>
      <div className="flex h-full flex-col items-center">
        <div className="flex min-h-0 flex-1 items-end">
        <motion.div
          layout
          className="flex flex-col items-center"
          style={{ height: pct(gearCm) }}
          transition={{ type: 'spring', stiffness: 200, damping: 26 }}
        >
          <span className="mb-1 text-[11px] font-medium text-teal tabular-nums">{gearCm}</span>
          <div
            className={cn(
              'flex-1 rounded-full bg-gradient-to-b from-[#19b8ac] to-sky shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]',
              gear === 'skis' ? 'w-2.5' : 'w-6',
            )}
          />
        </motion.div>
        </div>
        <span className="mt-1 text-[11px] text-muted">{gear === 'skis' ? t('Schiuri', 'Skis') : t('Placă', 'Board')}</span>
      </div>
    </div>
  )
}

export function RecommendedSizes({ profile }: { profile: UserProfile }) {
  const t = useT()
  const ski = recommendSkiLength(profile)
  const board = recommendBoardLength(profile)
  const isBoard = profile.preferred === 'snowboard'
  return (
    <GlassCard strong className="p-5 sm:p-6">
      <div className="mb-1 flex items-center gap-2">
        <Sparkles className="size-4 text-sunset" />
        <h2 className="text-[17px] font-semibold tracking-tight">{t('Mărimi recomandate', 'Recommended sizes')}</h2>
      </div>
      <p className="mb-4 text-[13px] text-muted">
        {t(
          'Centrele de închiriere le primesc odată cu fiecare cerere, ca echipamentul să fie pregătit când ajungi.',
          'Shops receive these with every request, so your gear is ready when you arrive.',
        )}
      </p>
      <Silhouette heightCm={profile.heightCm} gearCm={isBoard ? board : ski} gear={profile.preferred} />
      <div className="mt-3 -mx-1 space-y-0.5">
        <Row icon={<EquipmentIcon type="skis" className="size-4" />} label={t('Lungime schiuri', 'Ski length')} sub={t.loc(LEVEL_LABEL[profile.skillLevel])} value={`${ski} cm`} highlight={!isBoard} />
        <Row icon={<EquipmentIcon type="snowboard" className="size-4" />} label={t('Lungime placă', 'Board length')} sub={profile.stance === 'goofy' ? t('Poziție goofy', 'Goofy stance') : t('Poziție regular', 'Regular stance')} value={`${board} cm`} highlight={isBoard} />
        <Row icon={<EquipmentIcon type="boots" className="size-4" />} label={t('Clăpari', 'Boots')} sub={`Mondopoint ${mondopoint(profile.shoeSizeEu)}`} value={`EU ${profile.shoeSizeEu}`} />
        <Row icon={<EquipmentIcon type="helmet" className="size-4" />} label={t('Cască', 'Helmet')} value={recommendHelmet(profile.heightCm)} />
        {!isBoard && <Row icon={<EquipmentIcon type="poles" className="size-4" />} label={t('Bețe', 'Poles')} value={`${recommendPole(profile.heightCm)} cm`} />}
      </div>
      <p className="mt-3 text-xs text-muted">{t('Recomandări orientative. Personalul va ajusta mărimile la ridicare.', 'Rule-of-thumb guidance. Staff will fine-tune the fit at pickup.')}</p>
    </GlassCard>
  )
}
