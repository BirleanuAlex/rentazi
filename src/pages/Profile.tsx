import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Mountain, Ruler, UserRound } from 'lucide-react'
import { Avatar } from '@/components/ui/misc'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Field'
import { Segmented } from '@/components/ui/Segmented'
import { LEVEL_LABEL } from '@/lib/labels'
import { useT } from '@/i18n'
import { useSession } from '@/store/session'
import { toast } from '@/store/toast'
import type { SkillLevel, Stance, UserProfile } from '@/types'
import { ChoiceRow, ProfileSection } from '@/features/profile/ProfileSection'
import { RecommendedSizes } from '@/features/profile/RecommendedSizes'
import { SaveBar } from '@/features/profile/SaveBar'
import {
  NUMERIC,
  draftErrors,
  isDirty,
  resolveDraft,
  toDraft,
  type NumericKey,
  type ProfileDraft,
} from '@/features/profile/draft'

const LEVEL_TONE: Record<SkillLevel, 'teal' | 'sky' | 'sunset'> = {
  beginner: 'sky',
  intermediate: 'teal',
  advanced: 'sunset',
}

export function Profile() {
  const t = useT()
  const saved = useSession((s) => s.profile)
  const updateProfile = useSession((s) => s.updateProfile)
  const [draft, setDraft] = useState<ProfileDraft>(() => toDraft(saved))
  const [saving, setSaving] = useState(false)

  // Pick up external changes (e.g. demo reset) when there is nothing being edited.
  useEffect(() => {
    setDraft((d) => (isDirty(d, saved) ? d : toDraft(saved)))
  }, [saved])

  const live = useMemo(() => resolveDraft(draft, saved), [draft, saved])
  const errors = useMemo(() => draftErrors(draft, t), [draft, t])
  const dirty = isDirty(draft, saved)
  const invalid = Object.keys(errors).length > 0

  const set = <K extends keyof ProfileDraft>(k: K, v: ProfileDraft[K]) => setDraft((d) => ({ ...d, [k]: v }))

  const save = async () => {
    if (invalid) return
    setSaving(true)
    await new Promise((r) => setTimeout(r, 450))
    const next: UserProfile = { ...live, name: live.name.trim(), email: live.email.trim(), phone: live.phone.trim() }
    updateProfile(next)
    setDraft(toDraft(next))
    setSaving(false)
    toast({
      title: t('Profil salvat', 'Profile saved'),
      description: t(
        'Centrele de închiriere vor vedea mărimile actualizate în cererile noi.',
        'Shops will see your updated sizes on new requests.',
      ),
    })
  }

  const numberField = (k: NumericKey) => {
    const meta = NUMERIC[k]
    const err = errors[k]
    return (
      <Input
        label={t.loc(meta.label)}
        hint={err ? <span className="text-red-500">{err}</span> : undefined}
        type="number"
        inputMode="numeric"
        min={meta.min}
        max={meta.max}
        suffix={t.loc(meta.unit)}
        value={draft[k]}
        onChange={(e) => set(k, e.target.value)}
        aria-invalid={!!err}
        className={err ? 'border-red-400/70 focus:border-red-400 focus:ring-red-400/15' : undefined}
      />
    )
  }

  return (
    <div className="pb-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 30 }}
        className="mb-8 flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left"
      >
        <Avatar name={live.name.trim() || saved.name} size={96} className="shadow-xl ring-4" />
        <div className="min-w-0">
          <p className="mb-1 text-[13px] font-medium tracking-wide text-teal uppercase">{t('Profilul tău', 'Your profile')}</p>
          <h1 className="truncate text-3xl font-semibold tracking-tight sm:text-[40px] sm:leading-[1.1]">
            {live.name.trim() || t('Numele tău', 'Your name')}
          </h1>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <span className="inline-flex items-center gap-1.5 text-sm text-muted">
              <Mail className="size-3.5" />
              {live.email}
            </span>
            <Badge tone={LEVEL_TONE[live.skillLevel]} dot>
              {t.loc(LEVEL_LABEL[live.skillLevel])}
            </Badge>
            <Badge tone="slate">{live.preferred === 'skis' ? t('Schior', 'Skier') : t('Snowboarder', 'Snowboarder')}</Badge>
          </div>
        </div>
      </motion.div>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="space-y-5">
          <ProfileSection icon={<UserRound className="size-4.5" />} title={t('Date personale', 'Personal')} subtitle={t('Cum te poate contacta centrul de închiriere', 'How the shop can reach you')}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('Nume complet', 'Full name')}
                hint={errors.name && <span className="text-red-500">{errors.name}</span>}
                value={draft.name}
                onChange={(e) => set('name', e.target.value)}
                autoComplete="name"
              />
              <Input
                label={t('E-mail', 'Email')}
                hint={errors.email && <span className="text-red-500">{errors.email}</span>}
                type="email"
                value={draft.email}
                onChange={(e) => set('email', e.target.value)}
                autoComplete="email"
              />
              <Input label={t('Telefon', 'Phone')} type="tel" value={draft.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" />
              {numberField('age')}
            </div>
          </ProfileSection>

          <ProfileSection
            icon={<Ruler className="size-4.5" />}
            title={t('Măsurători', 'Measurements')}
            subtitle={t('Le folosim pentru mărimea schiurilor, a plăcii și a clăparilor', 'Used to size skis, boards and boots')}
            delay={0.05}
          >
            <div className="grid gap-4 sm:grid-cols-3">
              {numberField('heightCm')}
              {numberField('weightKg')}
              {numberField('shoeSizeEu')}
            </div>
          </ProfileSection>

          <ProfileSection icon={<Mountain className="size-4.5" />} title={t('Pe pârtie', 'Riding')} subtitle={t('Ajută centrul să aleagă modelul potrivit', 'Helps shops pick the right model')} delay={0.1}>
            <div className="space-y-5">
              <ChoiceRow label={t('Nivel', 'Skill level')} hint={t('Fii sincer, e pentru siguranța ta', 'Be honest, it keeps you safe')}>
                <Segmented<SkillLevel>
                  value={draft.skillLevel}
                  onChange={(v) => set('skillLevel', v)}
                  size="sm"
                  className="w-full sm:w-auto"
                  options={[
                    { value: 'beginner', label: t.loc(LEVEL_LABEL.beginner) },
                    { value: 'intermediate', label: t.loc(LEVEL_LABEL.intermediate) },
                    { value: 'advanced', label: t.loc(LEVEL_LABEL.advanced) },
                  ]}
                />
              </ChoiceRow>
              <div className="h-px bg-line" />
              <ChoiceRow label={t('Echipament preferat', 'Preferred gear')}>
                <Segmented<'skis' | 'snowboard'>
                  value={draft.preferred}
                  onChange={(v) => set('preferred', v)}
                  size="sm"
                  className="w-full sm:w-auto"
                  options={[
                    { value: 'skis', label: t('Schiuri', 'Skis') },
                    { value: 'snowboard', label: 'Snowboard' },
                  ]}
                />
              </ChoiceRow>
              <div className="h-px bg-line" />
              <ChoiceRow label={t('Poziție pe placă', 'Snowboard stance')} hint={t('Regular = piciorul stâng în față', 'Regular = left foot forward')}>
                <Segmented<Stance>
                  value={draft.stance}
                  onChange={(v) => set('stance', v)}
                  size="sm"
                  className="w-full sm:w-auto"
                  options={[
                    { value: 'regular', label: 'Regular' },
                    { value: 'goofy', label: 'Goofy' },
                  ]}
                />
              </ChoiceRow>
            </div>
          </ProfileSection>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 30, delay: 0.12 }}
          className="lg:sticky lg:top-28"
        >
          <RecommendedSizes profile={live} />
        </motion.div>
      </div>

      <SaveBar
        open={dirty}
        invalid={invalid}
        saving={saving}
        onSave={save}
        onDiscard={() => setDraft(toDraft(saved))}
      />
    </div>
  )
}
