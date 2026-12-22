import { ChevronRight, Ruler } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GlassCard } from '@/components/ui/GlassCard'
import { useT } from '@/i18n'
import { LEVEL_LABEL } from '@/lib/labels'
import { mondopoint, recommendBoardLength, recommendHelmet, recommendPole, recommendSkiLength } from '@/lib/sizing'
import type { UserProfile } from '@/types'

export function FitCard({ profile }: { profile: UserProfile }) {
  const t = useT()
  const rows: [string, string, string?][] = [
    [t('Lungime schi', 'Ski length'), `${recommendSkiLength(profile)} cm`],
    [t('Lungime placă', 'Board length'), `${recommendBoardLength(profile)} cm`],
    [t('Clăpari', 'Boots'), `EU ${profile.shoeSizeEu}`, `${mondopoint(profile.shoeSizeEu)} MP`],
    [t('Cască', 'Helmet'), recommendHelmet(profile.heightCm)],
    [t('Bețe', 'Poles'), `${recommendPole(profile.heightCm)} cm`],
  ]
  return (
    <GlassCard className="p-5">
      <div className="flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-xl bg-teal/10 text-teal">
          <Ruler className="size-4.5" />
        </span>
        <div>
          <h3 className="font-semibold tracking-tight">{t('Mărimile tale', 'Your fit')}</h3>
          <p className="text-xs text-muted">
            {profile.heightCm} cm · {profile.weightKg} kg · {t.loc(LEVEL_LABEL[profile.skillLevel])}
          </p>
        </div>
      </div>
      <dl className="mt-4 divide-y divide-line">
        {rows.map(([k, v, extra]) => (
          <div key={k} className="flex items-baseline justify-between py-2.5 text-sm">
            <dt className="text-muted">{k}</dt>
            <dd className="font-medium tabular-nums">
              {v}
              {extra && <span className="ml-1.5 text-xs font-normal text-muted">{extra}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <Link
        to="/profile"
        className="mt-2 inline-flex items-center gap-0.5 text-sm font-medium text-teal hover:text-teal-600"
      >
        {t('Editează măsurătorile', 'Edit measurements')}
        <ChevronRight className="size-4" />
      </Link>
    </GlassCard>
  )
}
