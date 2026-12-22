import type { ReactNode } from 'react'
import { CalendarDays, Mail, Phone, Ruler, Wrench } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { EquipmentIcon } from '@/components/EquipmentIcon'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import { Avatar } from '@/components/ui/misc'
import { useT } from '@/i18n'
import { LEVEL_LABEL, STATUS_LABEL, STATUS_TONE, TYPE_LABEL, UNIT_LABEL, UNIT_TONE } from '@/lib/labels'
import { formatDate, formatRange } from '@/lib/utils'
import type { InventoryUnit, Reservation } from '@/types'
import { avatarName, customerLabel } from './InventoryShared'

interface Props {
  unit: InventoryUnit | null
  reservation?: Reservation
  onClose: () => void
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
      <span className="text-muted">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  )
}

/** Unit details plus who currently has it (or will pick it up). */
export function InventoryUnitSheet({ unit, reservation, onClose }: Props) {
  const t = useT()
  const navigate = useNavigate()
  const u = unit
  const withCustomer = u && (u.status === 'reserved' || u.status === 'rented') && u.customerName

  return (
    <Sheet
      open={!!u}
      onClose={onClose}
      title={u ? <span className="font-mono">{u.code}</span> : null}
      subtitle={u ? `${u.name} · ${t('mărime', 'size')} ${u.size}` : null}
      footer={
        reservation ? (
          <Button variant="secondary" className="w-full" onClick={() => navigate('/business')}>
            {t('Deschide cererea', 'Open request')}
          </Button>
        ) : undefined
      }
    >
      {u && (
        <div className="space-y-5">
          <div className="flex items-center gap-4 rounded-[22px] bg-black/[0.03] p-4 dark:bg-white/[0.05]">
            <span className="grid size-12 place-items-center rounded-2xl bg-teal/10 text-teal">
              <EquipmentIcon type={u.type} className="size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{u.name}</p>
              <p className="text-[13px] text-muted">{t.loc(TYPE_LABEL[u.type])}</p>
            </div>
            <Badge tone={UNIT_TONE[u.status]} dot>
              {t.loc(UNIT_LABEL[u.status])}
            </Badge>
          </div>

          <div className="divide-y divide-line">
            <Row label={t('Cod unitate', 'Unit code')}>
              <span className="font-mono">{u.code}</span>
            </Row>
            <Row label={t('Mărime', 'Size')}>
              <span className="inline-flex items-center gap-1.5">
                <Ruler className="size-3.5 text-muted" />
                {u.size}
              </span>
            </Row>
            <Row label={t('Stare', 'Status')}>{t.loc(UNIT_LABEL[u.status])}</Row>
            {u.until && (
              <Row label={u.status === 'reserved' ? t('Ridicare pe', 'Pickup on') : t('Returnare pe', 'Due back')}>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-3.5 text-muted" />
                  {formatDate(u.until)}
                </span>
              </Row>
            )}
          </div>

          {withCustomer && (
            <section>
              <h3 className="mb-2 text-[13px] font-medium tracking-wide text-muted uppercase">
                {u.status === 'rented' ? t('Închiriat acum de', 'Currently with') : t('Rezervat pentru', 'Reserved for')}
              </h3>
              <div className="glass rounded-[22px] p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={avatarName(u.customerName!)} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{customerLabel(u.customerName!, t)}</p>
                    <p className="text-[13px] text-muted">
                      {reservation
                        ? `${t('Rezervat prin RentaZi', 'Booked via RentaZi')} · ${formatRange(reservation.startDate, reservation.endDate)}`
                        : t('Închiriere direct la ghișeu', 'Walk-in rental at the counter')}
                    </p>
                  </div>
                  {reservation && <Badge tone={STATUS_TONE[reservation.status]}>{t.loc(STATUS_LABEL[reservation.status])}</Badge>}
                </div>
                {reservation && (
                  <>
                    <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                      {[
                        [t('Înălțime', 'Height'), `${reservation.customer.heightCm} cm`],
                        [t('Greutate', 'Weight'), `${reservation.customer.weightKg} kg`],
                        [t('Pantof', 'Shoe'), `EU ${reservation.customer.shoeSizeEu}`],
                        [t('Nivel', 'Level'), t.loc(LEVEL_LABEL[reservation.customer.skillLevel])],
                      ].map(([k, v]) => (
                        <div key={k} className="rounded-2xl bg-black/[0.03] px-1 py-2 dark:bg-white/[0.05]">
                          <p className="text-[11px] text-muted">{k}</p>
                          <p className="truncate text-[13px] font-semibold">{v}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-col gap-1.5 text-sm">
                      <a href={`tel:${reservation.customer.phone}`} className="inline-flex items-center gap-2 text-teal hover:underline">
                        <Phone className="size-4" />
                        {reservation.customer.phone}
                      </a>
                      <a href={`mailto:${reservation.customer.email}`} className="inline-flex items-center gap-2 text-teal hover:underline">
                        <Mail className="size-4" />
                        {reservation.customer.email}
                      </a>
                    </div>
                  </>
                )}
              </div>
            </section>
          )}

          {u.status === 'available' && (
            <p className="rounded-2xl bg-teal/10 p-4 text-sm text-teal-600 dark:text-teal">
              {t('Pe raft, gata de închiriat. Va fi alocat automat când accepți o cerere potrivită.', 'On the rack and ready to go. It will be assigned automatically when a matching request is accepted.')}
            </p>
          )}
          {u.status === 'maintenance' && (
            <p className="flex items-start gap-2 rounded-2xl bg-slate/15 p-4 text-sm text-muted">
              <Wrench className="mt-0.5 size-4 shrink-0" />
              {t('În service pentru ceruire și ascuțirea cantelor. Nu poate fi rezervat până nu revine din service.', 'In the workshop for waxing and edge tuning. Not bookable until it is back in service.')}
            </p>
          )}
        </div>
      )}
    </Sheet>
  )
}
