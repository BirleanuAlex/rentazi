import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, Clock, Sparkles, StickyNote } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createReservation } from '@/api/reservations'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { Button } from '@/components/ui/Button'
import { Input, Label, Select, Textarea } from '@/components/ui/Field'
import { Segmented } from '@/components/ui/Segmented'
import { Sheet } from '@/components/ui/Sheet'
import { count, DAYS, ITEMS, type SelectedItem } from '@/features/shops/selection'
import { useT } from '@/i18n'
import { LEVEL_LABEL } from '@/lib/labels'
import { recommendedSize } from '@/lib/sizing'
import { formatLei, formatRange, isoDate, rentalDays } from '@/lib/utils'
import { useSession } from '@/store/session'
import { toast } from '@/store/toast'
import type { Reservation, SkillLevel, Stance } from '@/types'

const PICKUP_TIMES = Array.from({ length: 7 }, (_, i) => {
  const mins = 8 * 60 + i * 30
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`
})

type Customer = Reservation['customer']

interface Props {
  open: boolean
  onClose: () => void
  shop: { id: string; name: string }
  items: SelectedItem[]
  start: string
  end: string
  /** Keeps the page's dates in sync with what the user picks in the sheet. */
  onDatesChange?: (start: string, end: string) => void
  /** Called after the request is stored (e.g. to clear the page selection). */
  onSubmitted?: (r: Reservation) => void
}

export function ReserveSheet({ open, onClose, shop, items, start, end, onDatesChange, onSubmitted }: Props) {
  const t = useT()
  const navigate = useNavigate()
  const profile = useSession((s) => s.profile)

  const [startDate, setStartDate] = useState(start)
  const [endDate, setEndDate] = useState(end)
  const [pickupTime, setPickupTime] = useState('09:00')
  const [sizes, setSizes] = useState<Record<string, string>>({})
  const [customer, setCustomer] = useState<Customer>(() => toCustomer(profile))
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState<Reservation | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Fresh form every time the sheet opens.
  useEffect(() => {
    if (!open) return
    setStartDate(start)
    setEndDate(end)
    setPickupTime('09:00')
    setSizes(Object.fromEntries(items.map(({ item, size }) => [item.id, size])))
    setCustomer(toCustomer(profile))
    setNote('')
    setSubmitting(false)
    setDone(null)
    setError(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const days = rentalDays(startDate, endDate)
  const total = items.reduce((sum, s) => sum + s.item.pricePerDay, 0) * days
  const today = isoDate(new Date())

  const validation =
    items.length === 0
      ? t('Adaugă cel puțin un articol din catalog.', 'Add at least one item from the catalogue.')
      : !startDate || !endDate
        ? t('Alege perioada de închiriere.', 'Choose your rental dates.')
        : endDate < startDate
          ? t(
              'Data returnării trebuie să fie aceeași sau după data ridicării.',
              'The return date must be on or after the pickup date.',
            )
          : null

  const setDates = (s: string, e: string) => {
    setStartDate(s)
    setEndDate(e)
    onDatesChange?.(s, e)
  }

  async function submit() {
    if (validation) {
      setError(validation)
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      const r = await createReservation({
        shopId: shop.id,
        customer,
        items: items.map(({ item }) => ({
          equipmentId: item.id,
          type: item.type,
          name: `${item.brand} ${item.model}`,
          size: sizes[item.id] ?? recommendedSize(item, profile),
          pricePerDay: item.pricePerDay,
        })),
        startDate,
        endDate,
        pickupTime,
        note: note.trim(),
      })
      setDone(r)
      onSubmitted?.(r)
      toast({
        title: t('Cerere trimisă', 'Request sent'),
        description: t(
          `${shop.name} îți va confirma rezervarea în curând.`,
          `${shop.name} will confirm your reservation shortly.`,
        ),
      })
    } catch (e) {
      const msg = e instanceof Error ? e.message : t('Ceva nu a mers bine.', 'Something went wrong.')
      setError(msg)
      toast({ title: t('Cererea nu a putut fi trimisă', 'Could not send request'), description: msg, tone: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  const num = (k: 'heightCm' | 'weightKg' | 'shoeSizeEu') => ({
    value: String(customer[k] || ''),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setCustomer((c) => ({ ...c, [k]: Number(e.target.value) || 0 })),
  })

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={done ? undefined : t('Cerere de rezervare', 'Reservation request')}
      subtitle={done ? undefined : shop.name}
      footer={
        done ? undefined : (
          <div className="space-y-3">
            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-sm text-red-600 dark:text-red-400"
                  role="alert"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <p className="text-xs text-muted">
                  {count(t, days, ...DAYS)} · {count(t, items.length, ...ITEMS)}
                </p>
                <p className="text-xl font-semibold tracking-tight tabular-nums">{formatLei(total)}</p>
              </div>
              <Button variant="accent" size="lg" loading={submitting} onClick={submit}>
                {submitting ? t('Se trimite…', 'Sending…') : t('Trimite cererea', 'Send request')}
              </Button>
            </div>
          </div>
        )
      }
    >
      {done ? (
        <ReserveSuccess
          reservation={done}
          onView={() => {
            onClose()
            navigate('/reservations')
          }}
          onDone={onClose}
        />
      ) : (
        <div className="space-y-6">
          {/* Dates */}
          <section>
            <SectionTitle icon={<CalendarDays className="size-4" />}>{t('Perioada', 'When')}</SectionTitle>
            <div className="grid grid-cols-2 gap-3">
              <Input
                label={t('Ridicare', 'Pickup')}
                type="date"
                min={today}
                value={startDate}
                onChange={(e) => setDates(e.target.value, endDate && endDate < e.target.value ? e.target.value : endDate)}
              />
              <Input
                label={t('Returnare', 'Return')}
                type="date"
                min={startDate || today}
                value={endDate}
                onChange={(e) => setDates(startDate, e.target.value)}
              />
            </div>
            <div className="mt-3 grid grid-cols-2 items-end gap-3">
              <Select
                label={t('Ora de ridicare', 'Pickup time')}
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                options={PICKUP_TIMES.map((time) => ({ value: time, label: time }))}
              />
              <p className="flex h-11 items-center gap-1.5 text-[13px] text-muted">
                <Clock className="size-3.5" />
                {startDate && endDate && endDate >= startDate ? formatRange(startDate, endDate) : '—'}
              </p>
            </div>
          </section>

          {/* Items */}
          <section>
            <SectionTitle>{t('Echipament', 'Equipment')}</SectionTitle>
            {items.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line px-4 py-4 text-sm text-muted">
                {t('Nu ai selectat încă niciun articol.', 'No items selected yet.')}
              </p>
            ) : (
              <ul className="space-y-2">
                {items.map(({ item }) => {
                  const rec = recommendedSize(item, profile)
                  return (
                    <li key={item.id} className="flex items-center gap-3 rounded-2xl bg-black/[0.035] p-3 dark:bg-white/[0.05]">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal/10 text-teal">
                        <EquipmentIcon type={item.type} className="size-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {item.brand} {item.model}
                        </p>
                        <p className="text-xs text-muted tabular-nums">{formatLei(item.pricePerDay)} / {t('zi', 'day')}</p>
                      </div>
                      <Select
                        aria-label={t(`Mărime pentru ${item.model}`, `Size for ${item.model}`)}
                        className="h-9 w-[118px] rounded-xl text-sm"
                        value={sizes[item.id] ?? rec}
                        onChange={(e) => setSizes((s) => ({ ...s, [item.id]: e.target.value }))}
                        options={item.sizes.map((s) => ({ value: s, label: s === rec ? `${s} ★ ${t('potrivit', 'fit')}` : s }))}
                      />
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {/* Measurements */}
          <section>
            <SectionTitle
              icon={<Sparkles className="size-4" />}
              hint={t('Preluate din profilul tău', 'Prefilled from your profile')}
            >
              {t('Măsurătorile tale', 'Your measurements')}
            </SectionTitle>
            <div className="grid grid-cols-3 gap-3">
              <Input label={t('Înălțime', 'Height')} type="number" inputMode="numeric" suffix="cm" {...num('heightCm')} />
              <Input label={t('Greutate', 'Weight')} type="number" inputMode="numeric" suffix="kg" {...num('weightKg')} />
              <Input label={t('Mărime pantof', 'Shoe size')} type="number" inputMode="numeric" suffix="EU" {...num('shoeSizeEu')} />
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
              <Select
                label={t('Nivel', 'Level')}
                value={customer.skillLevel}
                onChange={(e) => setCustomer((c) => ({ ...c, skillLevel: e.target.value as SkillLevel }))}
                options={(Object.keys(LEVEL_LABEL) as SkillLevel[]).map((l) => ({ value: l, label: t.loc(LEVEL_LABEL[l]) }))}
              />
              <div>
                <Label>{t('Poziție (snowboard)', 'Stance')}</Label>
                <Segmented<Stance>
                  className="h-11 w-full items-center sm:w-auto"
                  value={customer.stance}
                  onChange={(v) => setCustomer((c) => ({ ...c, stance: v }))}
                  options={[
                    { value: 'regular', label: 'Regular' },
                    { value: 'goofy', label: 'Goofy' },
                  ]}
                />
              </div>
            </div>
          </section>

          {/* Note */}
          <section>
            <SectionTitle icon={<StickyNote className="size-4" />} hint={t('Opțional', 'Optional')}>
              {t('Mesaj pentru centrul de închiriere', 'Note for the shop')}
            </SectionTitle>
            <Textarea
              placeholder={t(
                'ex.: Venim cu doi copii și avem nevoie de un dulap pentru încălțăminte.',
                'e.g. Arriving with two kids, need a locker for shoes.',
              )}
              value={note}
              onChange={(e) => setNote((e.target as HTMLTextAreaElement).value)}
              maxLength={300}
            />
          </section>
        </div>
      )}
    </Sheet>
  )
}

function toCustomer(p: ReturnType<typeof useSession.getState>['profile']): Customer {
  const { name, email, phone, age, heightCm, weightKg, shoeSizeEu, skillLevel, stance } = p
  return { name, email, phone, age, heightCm, weightKg, shoeSizeEu, skillLevel, stance }
}

function SectionTitle({ icon, hint, children }: { icon?: React.ReactNode; hint?: string; children: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      {icon && <span className="text-teal">{icon}</span>}
      <h3 className="text-[15px] font-semibold tracking-tight">{children}</h3>
      {hint && <span className="ml-auto text-xs text-muted">{hint}</span>}
    </div>
  )
}

function ReserveSuccess({ reservation, onView, onDone }: { reservation: Reservation; onView: () => void; onDone: () => void }) {
  const t = useT()
  return (
    <div className="flex flex-col items-center px-2 pt-6 pb-2 text-center">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 18 }}
        className="relative grid size-24 place-items-center"
      >
        <motion.span
          className="absolute inset-0 rounded-full bg-teal/15"
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: [0.6, 1.25, 1], opacity: [0, 0.8, 1] }}
          transition={{ duration: 0.7, ease: [0.32, 0.72, 0, 1] }}
        />
        <span className="relative grid size-16 place-items-center rounded-full bg-gradient-to-b from-[#19b8ac] to-teal-600 shadow-[0_12px_30px_-10px_rgba(18,168,157,0.8)]">
          <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="white" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
            <motion.path
              d="M5 12.5l4.5 4.5L19 7.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.25, duration: 0.45, ease: 'easeOut' }}
            />
          </svg>
        </span>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight">{t('Cerere trimisă', 'Request sent')}</h2>
        <p className="mx-auto mt-2 max-w-xs text-[15px] text-muted">
          {t('Cererea a fost trimisă către ', 'Request sent to ')}
          <span className="font-medium text-ink">{reservation.shopName}</span>
          {t('. Vei primi o notificare când este acceptată.', ". You'll be notified when they accept.")}
        </p>
        <div className="mx-auto mt-5 inline-flex flex-wrap justify-center gap-x-4 gap-y-1 rounded-2xl bg-black/[0.04] px-4 py-2.5 text-[13px] text-muted dark:bg-white/[0.06]">
          <span>{formatRange(reservation.startDate, reservation.endDate)}</span>
          <span>{t('Ridicare la', 'Pickup')} {reservation.pickupTime}</span>
          <span className="font-medium text-ink tabular-nums">{formatLei(reservation.total)}</span>
        </div>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-8 flex w-full flex-col gap-2.5"
      >
        <Button variant="primary" size="lg" className="w-full" onClick={onView}>
          {t('Vezi rezervările mele', 'View my reservations')}
        </Button>
        <Button variant="ghost" size="lg" className="w-full" onClick={onDone}>
          {t('Gata', 'Done')}
        </Button>
      </motion.div>
    </div>
  )
}
