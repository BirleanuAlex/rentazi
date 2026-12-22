import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CalendarRange, Lightbulb, Search } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { EmptyState, PageHeader } from '@/components/ui/misc'
import { Segmented } from '@/components/ui/Segmented'
import { GlassCard } from '@/components/ui/GlassCard'
import { listMyReservations } from '@/api/reservations'
import { listShops } from '@/api/shops'
import { useApi } from '@/lib/useApi'
import { isoDate } from '@/lib/utils'
import { useSession } from '@/store/session'
import { useT } from '@/i18n'
import type { Reservation } from '@/types'
import { MyReservationCard, MyReservationSkeleton } from '@/features/reservations/MyReservationCard'

type Tab = 'upcoming' | 'past'

const isPast = (r: Reservation, today: string) =>
  r.status === 'returned' || r.status === 'rejected' || r.endDate < today

export function MyReservations() {
  const t = useT()
  const email = useSession((s) => s.profile.email)
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('upcoming')
  const { data, loading } = useApi(() => listMyReservations(email), [email])
  const { data: shops } = useApi(() => listShops(), [])

  const hues = useMemo(() => new Map(shops?.map((s) => [s.id, s.hue])), [shops])

  const { upcoming, past } = useMemo(() => {
    const today = isoDate(new Date())
    const all = data ?? []
    return {
      upcoming: all.filter((r) => !isPast(r, today)).sort((a, b) => a.startDate.localeCompare(b.startDate)),
      past: all.filter((r) => isPast(r, today)).sort((a, b) => b.startDate.localeCompare(a.startDate)),
    }
  }, [data])

  const list = tab === 'upcoming' ? upcoming : past
  const hasPending = upcoming.some((r) => r.status === 'pending')

  return (
    <div>
      <PageHeader
        eyebrow={t('Rezervări', 'Reservations')}
        title={t('Închirierile mele', 'My rentals')}
        actions={
          <Segmented<Tab>
            value={tab}
            onChange={setTab}
            options={[
              { value: 'upcoming', label: <>{t('Viitoare', 'Upcoming')}{data && <Count n={upcoming.length} />}</> },
              { value: 'past', label: <>{t('Anterioare', 'Past')}{data && <Count n={past.length} />}</> },
            ]}
          />
        }
      >
        {t(
          'Urmărește fiecare cerere, din momentul în care o trimiți până când returnezi echipamentul.',
          'Track every request from the moment you send it to the moment you hand the gear back.',
        )}
      </PageHeader>

      <AnimatePresence>
        {hasPending && tab === 'upcoming' && (
          <GlassCard
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="mb-5 flex items-start gap-3 rounded-[22px] px-4 py-3.5"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-sunset/12 text-sunset">
              <Lightbulb className="size-4" />
            </span>
            <p className="text-sm text-muted">
              <span className="font-medium text-ink">{t('Sfat pentru demo:', 'Demo tip:')}</span>{' '}
              {t(
                'treci în modul centru de închiriere (din meniul avatarului), acceptă-ți propria cerere, apoi revino aici ca să vezi cum se actualizează.',
                'switch to the rental shop view (avatar menu) to accept your own request, then come back here to watch it update.',
              )}
            </p>
          </GlassCard>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <MyReservationSkeleton />
          <MyReservationSkeleton />
        </div>
      ) : list.length === 0 ? (
        <GlassCard initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <EmptyState
            icon={<CalendarRange className="size-6" />}
            title={tab === 'upcoming' ? t('Nicio închiriere viitoare', 'No upcoming rentals') : t('Nicio închiriere anterioară încă', 'No past rentals yet')}
            action={
              <Button variant="accent" onClick={() => navigate('/explore')}>
                <Search className="size-4" />
                {t('Caută un centru de închiriere', 'Find a rental shop')}
              </Button>
            }
          >
            {tab === 'upcoming'
              ? t(
                  'Alege un centru de lângă pârtie și trimite o cerere în mai puțin de un minut. Mărimile tale sunt completate automat.',
                  'Pick a shop near your slope and send a request in under a minute. Your sizes are filled in for you.',
                )
              : t(
                  'După ce returnezi echipamentul, închirierile tale vor apărea aici.',
                  'Once you return your gear, your rentals will show up here.',
                )}
          </EmptyState>
        </GlassCard>
      ) : (
        <motion.div layout className="grid items-start gap-4 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {list.map((r, i) => (
              <MyReservationCard key={r.id} r={r} hue={hues.get(r.shopId)} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  )
}

function Count({ n }: { n: number }) {
  return (
    <span className="ml-0.5 rounded-full bg-black/[0.06] px-1.5 text-[11px] tabular-nums dark:bg-white/10">{n}</span>
  )
}
