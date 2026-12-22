import { CalendarDays, Check, Clock, Mail, MessageSquareQuote, Phone, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/misc'
import { Sheet } from '@/components/ui/Sheet'
import { useT } from '@/i18n'
import { LEVEL_LABEL, STATUS_LABEL, STATUS_TONE, TYPE_LABEL } from '@/lib/labels'
import { formatDate, formatLei, rentalDays } from '@/lib/utils'
import type { Reservation } from '@/types'
import { NEXT_ACTION, type RequestActions } from './RequestActions'
import { count, timeAgo } from './RequestMeta'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h3 className="mb-2.5 text-xs font-medium tracking-wide text-muted uppercase">{title}</h3>
      {children}
    </section>
  )
}

function Measure({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-2xl bg-black/[0.035] px-3 py-2.5 dark:bg-white/[0.06]">
      <div className="text-[11px] font-medium text-muted">{label}</div>
      <div className="mt-0.5 text-[15px] font-semibold tracking-tight">{value}</div>
    </div>
  )
}

interface Props {
  r: Reservation | undefined
  open: boolean
  onClose: () => void
  actions: RequestActions
}

export function RequestDetailSheet({ r, open, onClose, actions }: Props) {
  const t = useT()
  if (!r) return <Sheet open={false} onClose={onClose}>{null}</Sheet>

  const days = rentalDays(r.startDate, r.endDate)
  const busy = actions.busy[r.id]
  const next = NEXT_ACTION[r.status]
  const c = r.customer

  const footer =
    r.status === 'pending' ? (
      <div className="flex gap-2.5">
        <Button variant="danger" className="flex-1" loading={busy === 'rejected'} disabled={!!busy} onClick={() => actions.run(r, 'rejected')}>
          {busy !== 'rejected' && <X className="size-4" />}
          {t('Refuză', 'Decline')}
        </Button>
        <Button className="flex-[1.4]" loading={busy === 'accepted'} disabled={!!busy} onClick={() => actions.run(r, 'accepted')}>
          {busy !== 'accepted' && <Check className="size-4" />}
          {t('Acceptă cererea', 'Accept request')}
        </Button>
      </div>
    ) : next ? (
      <Button className="w-full" loading={busy === next.to} disabled={!!busy} onClick={() => actions.run(r, next.to)}>
        {t.loc(next.label)}
      </Button>
    ) : undefined

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={`${t('Cererea', 'Request')} #${r.id.replace(/^r-/, '')}`}
      subtitle={`${t('Primită', 'Received')} ${timeAgo(r.createdAt, t)}`}
      footer={footer}
    >
      <div className="flex items-center gap-3.5">
        <Avatar name={c.name} size={52} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-lg font-semibold tracking-tight">{c.name}</div>
          <div className="mt-1">
            <Badge tone={STATUS_TONE[r.status]} dot>
              {t.loc(STATUS_LABEL[r.status])}
            </Badge>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <a
          href={`tel:${c.phone.replace(/\s/g, '')}`}
          className="flex min-w-0 items-center gap-2 rounded-2xl border border-line bg-field px-3 py-2.5 text-[13px] font-medium transition hover:border-teal/40"
        >
          <Phone className="size-4 shrink-0 text-teal" />
          <span className="truncate">{c.phone}</span>
        </a>
        <a
          href={`mailto:${c.email}`}
          className="flex min-w-0 items-center gap-2 rounded-2xl border border-line bg-field px-3 py-2.5 text-[13px] font-medium transition hover:border-teal/40"
        >
          <Mail className="size-4 shrink-0 text-teal" />
          <span className="truncate">{c.email}</span>
        </a>
      </div>

      <Section title={t('Măsurile clientului', 'Rider measurements')}>
        <div className="grid grid-cols-3 gap-2">
          <Measure label={t('Înălțime', 'Height')} value={`${c.heightCm} cm`} />
          <Measure label={t('Greutate', 'Weight')} value={`${c.weightKg} kg`} />
          <Measure label={t('Mărime pantof (EU)', 'Shoe (EU)')} value={c.shoeSizeEu} />
          <Measure label={t('Nivel', 'Level')} value={t.loc(LEVEL_LABEL[c.skillLevel])} />
          <Measure label={t('Poziție', 'Stance')} value={c.stance === 'goofy' ? 'Goofy' : 'Regular'} />
          <Measure label={t('Vârstă', 'Age')} value={c.age} />
        </div>
      </Section>

      <Section title={t('Echipament', 'Equipment')}>
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-field">
          {r.items.map((it, i) => (
            <li key={i} className="flex items-center gap-3 px-3.5 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-teal/10 text-teal">
                <EquipmentIcon type={it.type} className="size-4.5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{it.name}</span>
                <span className="text-xs text-muted">
                  {t.loc(TYPE_LABEL[it.type])} · {t('mărime', 'size')} {it.size}
                </span>
              </span>
              <span className="text-right text-sm tabular-nums">
                {formatLei(it.pricePerDay)}
                <span className="block text-[11px] text-muted">{t('pe zi', 'per day')}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={t('Închiriere', 'Rental')}>
        <div className="grid grid-cols-2 gap-2">
          <Measure
            label={t('Perioadă', 'Dates')}
            value={
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4 text-teal" />
                {formatDate(r.startDate)} → {formatDate(r.endDate)}
              </span>
            }
          />
          <Measure
            label={t('Ridicare', 'Pickup')}
            value={
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4 text-teal" />
                {r.pickupTime}, {formatDate(r.startDate)}
              </span>
            }
          />
        </div>
      </Section>

      {r.note && (
        <Section title={t('Mesaj de la client', 'Note from customer')}>
          <div className="flex gap-3 rounded-2xl bg-sky/8 px-4 py-3 text-sm leading-relaxed">
            <MessageSquareQuote className="mt-0.5 size-4 shrink-0 text-sky" />
            <p className="text-ink/90">{r.note}</p>
          </div>
        </Section>
      )}

      <div className="mt-6 flex items-end justify-between rounded-2xl bg-gradient-to-br from-teal/10 to-sky/10 px-4 py-3.5">
        <div className="text-sm text-muted">
          Total · {count(t, days, ['zi', 'zile'], ['day', 'days'])}
        </div>
        <div className="text-2xl font-semibold tracking-tight tabular-nums">{formatLei(r.total)}</div>
      </div>
    </Sheet>
  )
}
