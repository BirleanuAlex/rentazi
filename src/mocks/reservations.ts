import type { Reservation } from '@/types'

const c = (
  name: string,
  email: string,
  heightCm: number,
  weightKg: number,
  shoeSizeEu: number,
  skillLevel: Reservation['customer']['skillLevel'],
  age: number,
): Reservation['customer'] => ({
  name,
  email,
  phone: '+40 7' + String(10000000 + name.length * 1234567).slice(0, 8),
  age,
  heightCm,
  weightKg,
  shoeSizeEu,
  skillLevel,
  stance: 'regular',
})

const it = (shopId: string, key: string, type: Reservation['items'][number]['type'], name: string, size: string, price: number) => ({
  equipmentId: `${shopId}-${key}`,
  type,
  name,
  size,
  pricePerDay: price,
})

const P = 'interski-poiana'
const S = 'eskimos-ski-rental-sinaia'

/** Seed requests, so dashboards look alive at first open. */
export const SEED_RESERVATIONS: Reservation[] = [
  { id: 'r-1001', shopId: P, shopName: 'Interski Poiana Brașov', customer: c('Andrei Popescu', 'andrei@example.com', 182, 80, 44, 'advanced', 34), items: [it(P, 'ski-shape', 'skis', 'Head Supershape e-Rally', '177', 120), it(P, 'boot-ski', 'boots', 'Salomon S/Pro ski boots', '44', 35)], startDate: '2026-12-27', endDate: '2026-12-30', pickupTime: '08:30', note: 'Ajung cu prima telegondolă.', status: 'pending', createdAt: '2026-12-21T09:12:00Z', total: 620 },
  { id: 'r-1002', shopId: P, shopName: 'Interski Poiana Brașov', customer: c('Ioana Dumitrescu', 'ioana@example.com', 165, 58, 38, 'beginner', 27), items: [it(P, 'ski-exp', 'skis', 'Rossignol Experience 76', '152', 60), it(P, 'boot-ski', 'boots', 'Salomon S/Pro ski boots', '38', 35), it(P, 'helmet', 'helmet', 'Smith Mission MIPS', 'S', 20)], startDate: '2026-12-26', endDate: '2026-12-28', pickupTime: '09:00', note: 'Prima dată pe schiuri, vă rog să verificați legăturile.', status: 'pending', createdAt: '2026-12-21T11:40:00Z', total: 345 },
  { id: 'r-1003', shopId: P, shopName: 'Interski Poiana Brașov', customer: c('Mihai Stan', 'mihai@example.com', 176, 74, 42, 'intermediate', 41), items: [it(P, 'sb-custom', 'snowboard', 'Burton Custom', '158', 100), it(P, 'boot-sb', 'boots', 'Burton Moto snowboard boots', '42', 30)], startDate: '2026-12-22', endDate: '2026-12-24', pickupTime: '10:00', note: '', status: 'accepted', createdAt: '2026-12-19T16:05:00Z', total: 390 },
  { id: 'r-1004', shopId: P, shopName: 'Interski Poiana Brașov', customer: c('Elena Marin', 'elena@example.com', 170, 62, 39, 'intermediate', 30), items: [it(P, 'ski-redster', 'skis', 'Atomic Redster X5', '160', 85), it(P, 'poles', 'poles', 'Leki Neolite poles', '120', 10)], startDate: '2026-12-20', endDate: '2026-12-23', pickupTime: '08:45', note: '', status: 'picked_up', createdAt: '2026-12-17T08:30:00Z', total: 380 },
  { id: 'r-1005', shopId: P, shopName: 'Interski Poiana Brașov', customer: c('Radu Georgescu', 'radu@example.com', 188, 90, 45, 'advanced', 38), items: [it(P, 'ski-stance', 'skis', 'Salomon Stance 84', '177', 130)], startDate: '2026-12-18', endDate: '2026-12-20', pickupTime: '09:30', note: '', status: 'returned', createdAt: '2026-12-15T12:00:00Z', total: 390 },
  { id: 'r-1006', shopId: P, shopName: 'Interski Poiana Brașov', customer: c('Cristina Pavel', 'cristina@example.com', 160, 52, 37, 'beginner', 22), items: [it(P, 'sb-ripcord', 'snowboard', 'Burton Ripcord', '146', 70)], startDate: '2026-12-23', endDate: '2026-12-23', pickupTime: '11:00', note: 'Doar o zi, se poate?', status: 'rejected', createdAt: '2026-12-18T19:20:00Z', total: 70 },
  { id: 'r-1007', shopId: P, shopName: 'Interski Poiana Brașov', customer: c('Vlad Ionescu', 'vlad@example.com', 179, 77, 43, 'intermediate', 29), items: [it(P, 'ski-redster', 'skis', 'Atomic Redster X5', '170', 85), it(P, 'boot-ski', 'boots', 'Salomon S/Pro ski boots', '43', 35), it(P, 'helmet', 'helmet', 'Smith Mission MIPS', 'L', 20)], startDate: '2026-12-21', endDate: '2026-12-26', pickupTime: '08:15', note: '', status: 'picked_up', createdAt: '2026-12-16T10:00:00Z', total: 840 },
  { id: 'r-1008', shopId: S, shopName: "Eskimo's Ski Rental", customer: c('Ana Petrescu', 'ana@example.com', 168, 60, 39, 'intermediate', 33), items: [it(S, 'ski-redster', 'skis', 'Atomic Redster X5', '160', 90)], startDate: '2026-12-28', endDate: '2026-12-31', pickupTime: '09:00', note: '', status: 'pending', createdAt: '2026-12-21T07:00:00Z', total: 360 },
  { id: 'r-1009', shopId: S, shopName: "Eskimo's Ski Rental", customer: c('Bogdan Tudor', 'bogdan@example.com', 185, 85, 45, 'advanced', 45), items: [it(S, 'sb-team', 'snowboard', 'Nitro Team Pro', '160', 120)], startDate: '2026-12-22', endDate: '2026-12-25', pickupTime: '08:00', note: '', status: 'accepted', createdAt: '2026-12-20T18:00:00Z', total: 480 },
  // The demo skier's own history.
  { id: 'r-0901', shopId: 'snowline-azuga', shopName: 'SNOWLINE', customer: c('Maria Ionescu', 'maria.ionescu@example.com', 168, 60, 39, 'intermediate', 31), items: [it('snowline-azuga', 'ski-redster', 'skis', 'Atomic Redster X5', '160', 80), it('snowline-azuga', 'boot-ski', 'boots', 'Salomon S/Pro ski boots', '39', 35)], startDate: '2026-02-14', endDate: '2026-02-16', pickupTime: '09:00', note: '', status: 'returned', createdAt: '2026-02-01T10:00:00Z', total: 345 },
  { id: 'r-0902', shopId: S, shopName: "Eskimo's Ski Rental", customer: c('Maria Ionescu', 'maria.ionescu@example.com', 168, 60, 39, 'intermediate', 31), items: [it(S, 'ski-redster', 'skis', 'Atomic Redster X5', '160', 90), it(S, 'helmet', 'helmet', 'Smith Mission MIPS', 'M', 20)], startDate: '2027-01-09', endDate: '2027-01-11', pickupTime: '08:30', note: 'Weekend cu prietenii.', status: 'accepted', createdAt: '2026-12-12T14:00:00Z', total: 330 },
]
