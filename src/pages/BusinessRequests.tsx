import { CircleCheck, Inbox, LayoutGrid, List, Mountain, Search, Wallet, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { listShopReservations } from '@/api/reservations'
import { shopName } from '@/api/shops'
import { Chip } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Field'
import { EmptyState, PageHeader, Skeleton, Stat } from '@/components/ui/misc'
import { Segmented } from '@/components/ui/Segmented'
import { RequestDetailSheet } from '@/features/business/RequestDetailSheet'
import { useRequestActions } from '@/features/business/RequestActions'
import { matchesQuery, roCount, todayIso } from '@/features/business/RequestMeta'
import { RequestsBoard } from '@/features/business/RequestsBoard'
import { RequestsList } from '@/features/business/RequestsList'
import { useT, type T } from '@/i18n'
import { useApi } from '@/lib/useApi'
import { formatLei } from '@/lib/utils'
import { useSession } from '@/store/session'

type View = 'board' | 'list'

function greeting(t: T) {
  const h = new Date().getHours()
  return h < 12 ? t('Bună dimineața', 'Good morning') : h < 18 ? t('Bună ziua', 'Good afternoon') : t('Bună seara', 'Good evening')
}

export function BusinessRequests() {
  const t = useT()
  const shopId = useSession((s) => s.businessShopId)
  const { data } = useApi(() => listShopReservations(shopId), [shopId])
  const actions = useRequestActions(data)
  const all = actions.requests

  const [view, setView] = useState<View>('board')
  const [query, setQuery] = useState('')
  const [showDeclined, setShowDeclined] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  const today = todayIso()
  const kpi = useMemo(() => {
    const by = (s: string) => all.filter((r) => r.status === s)
    const accepted = by('accepted')
    const out = by('picked_up')
    return {
      pending: by('pending').length,
      newToday: by('pending').filter((r) => r.createdAt.slice(0, 10) === today).length,
      accepted: accepted.length,
      pickupsToday: accepted.filter((r) => r.startDate === today).length,
      out: out.length,
      dueBack: out.filter((r) => r.endDate === today).length,
      declined: by('rejected').length,
      revenue: all
        .filter((r) => r.status === 'accepted' || r.status === 'picked_up' || r.status === 'returned')
        .reduce((sum, r) => sum + r.total, 0),
    }
  }, [all, today])

  const filtered = useMemo(() => all.filter((r) => matchesQuery(r, query)), [all, query])
  const listed = showDeclined ? filtered : filtered.filter((r) => r.status !== 'rejected')
  const selected = all.find((r) => r.id === selectedId)

  const openRequest = (id: string) => {
    setSelectedId(id)
    setOpen(true)
  }

  const name = shopName(shopId)
  const dateLabel = new Intl.DateTimeFormat(t.locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())

  return (
    <>
      <PageHeader eyebrow={dateLabel} title={`${greeting(t)}, ${name}`}>
        {data === undefined
          ? t('Se încarcă cererile…', 'Loading your requests…')
          : kpi.pending > 0
            ? t(
                `Ai ${roCount(kpi.pending, 'cerere', 'cereri')} în așteptarea unui răspuns${kpi.pickupsToday ? ` și ${roCount(kpi.pickupsToday, 'ridicare programată', 'ridicări programate')} azi` : ''}.`,
                `You have ${kpi.pending} ${kpi.pending === 1 ? 'request' : 'requests'} waiting for a reply${kpi.pickupsToday ? ` and ${kpi.pickupsToday} ${kpi.pickupsToday === 1 ? 'pickup' : 'pickups'} today` : ''}.`,
              )
            : t('Totul e la zi. Cererile noi de rezervare apar aici imediat.', 'All caught up. New booking requests will appear here instantly.')}
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {data === undefined ? (
          Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[118px] rounded-[22px]" />)
        ) : (
          <>
            <Stat
              label={t('Cereri noi', 'New requests')}
              value={kpi.pending}
              hint={kpi.newToday ? t(`${kpi.newToday} ${kpi.newToday === 1 ? 'primită' : 'primite'} azi`, `${kpi.newToday} received today`) : t('Așteaptă răspunsul tău', 'Awaiting your reply')}
              tone="sunset"
              icon={<Inbox className="size-4" />}
            />
            <Stat
              label={t('De ridicat', 'Upcoming pickups')}
              value={kpi.accepted}
              hint={kpi.pickupsToday ? t(`${kpi.pickupsToday} azi`, `${kpi.pickupsToday} today`) : t('Niciuna azi', 'None today')}
              tone="teal"
              icon={<CircleCheck className="size-4" />}
            />
            <Stat
              label={t('Pe pârtie acum', 'Out on the slopes')}
              value={kpi.out}
              hint={kpi.dueBack ? t(`${kpi.dueBack} de returnat azi`, `${kpi.dueBack} due back today`) : t('Închirieri în desfășurare', 'Rentals in progress')}
              tone="sky"
              icon={<Mountain className="size-4" />}
            />
            <Stat
              label={t('Venituri în acest sezon', 'Revenue this season')}
              value={formatLei(kpi.revenue)}
              hint={t('Acceptate și finalizate', 'Accepted and completed')}
              tone="navy"
              icon={<Wallet className="size-4" />}
            />
          </>
        )}
      </div>

      <div className="mt-8 mb-4 flex flex-wrap items-center gap-3">
        <Segmented<View>
          value={view}
          onChange={setView}
          options={[
            { value: 'board', label: <><LayoutGrid className="size-4" />{t('Panou', 'Board')}</> },
            { value: 'list', label: <><List className="size-4" />{t('Listă', 'List')}</> },
          ]}
        />
        <Chip active={showDeclined} onClick={() => setShowDeclined((v) => !v)}>
          <XCircle className="size-4" />
          {t('Refuzate', 'Declined')}
          <span className="tabular-nums opacity-60">{kpi.declined}</span>
        </Chip>
        <div className="ml-auto w-full sm:w-72">
          <Input
            icon={<Search className="size-4" />}
            placeholder={t('Caută clienți', 'Search customers')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="rounded-full"
            aria-label={t('Caută după numele clientului', 'Search by customer name')}
          />
        </div>
      </div>

      {data === undefined ? (
        <div className="grid gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className={i ? 'hidden h-80 rounded-[26px] lg:block' : 'h-80 rounded-[26px]'} />
          ))}
        </div>
      ) : query && filtered.length === 0 ? (
        <div className="glass rounded-[26px]">
          <EmptyState icon={<Search className="size-6" />} title={t('Niciun client găsit', 'No matching customers')}>
            {t(`Nicio cerere la ${name} pe numele „${query}”.`, `Nobody named “${query}” has a request with ${name}.`)}
          </EmptyState>
        </div>
      ) : view === 'board' ? (
        <RequestsBoard requests={filtered} actions={actions} showDeclined={showDeclined} onOpen={openRequest} />
      ) : listed.length === 0 ? (
        <div className="glass rounded-[26px]">
          <EmptyState icon={<Inbox className="size-6" />} title={t('Încă nicio cerere', 'No requests yet')}>
            {t(`Când clienții rezervă echipament la ${name}, cererile lor apar aici.`, `When skiers book gear at ${name}, their requests show up here.`)}
          </EmptyState>
        </div>
      ) : (
        <RequestsList requests={listed} onOpen={openRequest} />
      )}

      <RequestDetailSheet r={selected} open={open && !!selected} onClose={() => setOpen(false)} actions={actions} />
    </>
  )
}
