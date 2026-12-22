import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import { CircleCheck, Inbox, Mountain, PackageCheck, XCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { useT } from '@/i18n'
import { STATUS_LABEL } from '@/lib/labels'
import { cn } from '@/lib/utils'
import type { Localized, Reservation, ReservationStatus } from '@/types'
import type { RequestActions } from './RequestActions'
import { RequestCard } from './RequestCard'

const L = (ro: string, en: string): Localized => ({ ro, en })

const COLUMNS: { status: ReservationStatus; dot: string; icon: ReactNode; empty: Localized; hint: Localized }[] = [
  { status: 'pending', dot: 'bg-sunset', icon: <Inbox className="size-6" />, empty: L('Nicio cerere nouă', 'Inbox zero'), hint: L('Cererile de rezervare noi apar aici.', 'New booking requests land here.') },
  { status: 'accepted', dot: 'bg-teal', icon: <CircleCheck className="size-6" />, empty: L('Nimic programat', 'Nothing scheduled'), hint: L('Cererile acceptate așteaptă aici să fie ridicate.', 'Accepted requests wait here for pickup.') },
  { status: 'picked_up', dot: 'bg-sky', icon: <Mountain className="size-6" />, empty: L('Tot echipamentul e în magazin', 'All gear in store'), hint: L('Închirierile aflate acum pe pârtie.', 'Rentals currently out on the slopes.') },
  { status: 'returned', dot: 'bg-slate', icon: <PackageCheck className="size-6" />, empty: L('Încă nicio returnare', 'No returns yet'), hint: L('Închirierile încheiate apar aici.', 'Completed rentals show up here.') },
  { status: 'rejected', dot: 'bg-red-500', icon: <XCircle className="size-6" />, empty: L('Nicio cerere refuzată', 'Nothing declined'), hint: L('Cererile refuzate rămân aici pentru evidență.', 'Declined requests are kept for reference.') },
]

interface Props {
  requests: Reservation[]
  actions: RequestActions
  showDeclined: boolean
  onOpen: (id: string) => void
}

export function RequestsBoard({ requests, actions, showDeclined, onOpen }: Props) {
  const t = useT()
  const cols = COLUMNS.filter((c) => showDeclined || c.status !== 'rejected')
  return (
    <LayoutGroup>
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:snap-none lg:overflow-visible lg:px-0">
        {cols.map((c) => {
          const items = requests.filter((r) => r.status === c.status)
          return (
            <motion.section
              key={c.status}
              layout="position"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                'glass sheen flex w-[84vw] max-w-[340px] shrink-0 snap-start flex-col rounded-[26px] p-2.5 sm:w-[300px]',
                'lg:w-auto lg:max-w-none lg:min-w-0 lg:flex-1 lg:shrink',
              )}
            >
              <header className="flex items-center gap-2 px-2.5 pt-1.5 pb-3">
                <span className={cn('size-2 rounded-full', c.dot)} />
                <h3 className="text-sm font-semibold tracking-tight">{t.loc(STATUS_LABEL[c.status])}</h3>
                <motion.span
                  key={items.length}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-black/[0.05] px-2 text-xs font-semibold text-muted tabular-nums dark:bg-white/[0.08]"
                >
                  {items.length}
                </motion.span>
              </header>
              <div className="flex min-h-[180px] flex-1 flex-col gap-2.5">
                <AnimatePresence mode="popLayout" initial={false}>
                  {items.map((r) => (
                    <RequestCard key={r.id} r={r} actions={actions} onOpen={onOpen} />
                  ))}
                  {items.length === 0 && (
                    <motion.div
                      key="empty"
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-1 flex-col items-center justify-center rounded-[20px] border border-dashed border-line px-4 py-8 text-center"
                    >
                      <div className="mb-3 grid size-11 place-items-center rounded-2xl bg-teal/10 text-teal">{c.icon}</div>
                      <p className="text-sm font-semibold tracking-tight">{t.loc(c.empty)}</p>
                      <p className="mt-0.5 text-xs text-muted">{t.loc(c.hint)}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.section>
          )
        })}
      </div>
    </LayoutGroup>
  )
}
