import type { Localized, Shop } from '@/types'
import { buildCatalogue } from './equipment'

const ALL = ['ski-exp', 'ski-redster', 'ski-shape', 'ski-stance', 'sb-ripcord', 'sb-custom', 'sb-team', 'boot-ski', 'boot-sb', 'helmet', 'poles']
const SKI_FOCUS = ['ski-exp', 'ski-redster', 'ski-shape', 'boot-ski', 'helmet', 'poles', 'sb-ripcord', 'boot-sb']
const BASIC = ['ski-exp', 'ski-redster', 'sb-ripcord', 'boot-ski', 'boot-sb', 'helmet', 'poles']

const L = (ro: string, en: string): Localized => ({ ro, en })

const TAG = {
  school: L('Școală de schi', 'Ski school'),
  gondola: L('Lângă telegondolă', 'Next to the gondola'),
  cableCar: L('Lângă telecabină', 'Next to the cable car'),
  sorica: L('Pârtia Sorica', 'Sorica slope'),
  snowboard: L('Snowboard', 'Snowboard'),
  kids: L('Echipament copii', 'Kids gear'),
  clabucet: L('Zona Clăbucet', 'Clăbucet area'),
  parking: L('Parcare aproape', 'Parking nearby'),
}

type Seed = Omit<Shop, 'equipment'> & { kit: string[]; price: number }

/**
 * The partner shops the RentaZi team picked (name, address and Maps link are real).
 * Pin positions are approximate. Catalogue, sizes, prices and stock are sample data.
 */
const SEEDS: Seed[] = [
  {
    id: 'centru-inchirieri-azuga', name: 'Centru de închirieri echipamente sportive', resort: 'Azuga', town: 'Azuga',
    address: 'Str. Sorica, 105100 Azuga', lat: 45.4512, lng: 25.5618, mapsUrl: 'https://maps.app.goo.gl/7TmAf3fNuAibRbAD6', school: false,
    description: L('Centru de închirieri pentru schi și snowboard, la baza pârtiei Sorica din Azuga.', 'Ski and snowboard rental at the foot of the Sorica slope in Azuga.'),
    hue: 150, tags: [TAG.sorica, TAG.kids], kit: BASIC, price: 0.8,
  },
  {
    id: 'snowline-azuga', name: 'SNOWLINE', resort: 'Azuga', town: 'Azuga',
    address: 'Str. Sorica 4, 105100 Azuga', lat: 45.4498, lng: 25.5641, mapsUrl: 'https://maps.app.goo.gl/eUWPKXDVPPEZDTQ38', school: true,
    description: L('Școală de schi și snowboard și centru de închiriere echipament sportiv în Azuga.', 'Ski and snowboard school and sports equipment rental in Azuga.'),
    hue: 205, tags: [TAG.school, TAG.sorica, TAG.snowboard], kit: ALL, price: 0.9,
  },
  {
    id: 'obi-arena-montana-azuga', name: 'OBI Arena Montană', resort: 'Azuga', town: 'Azuga',
    address: 'Str. Sorica, 105100 Azuga', lat: 45.4524, lng: 25.5597, mapsUrl: 'https://maps.app.goo.gl/qNzeW5EBKYv6kPK17', school: false,
    description: L('Centru de închirieri echipament sportiv pe strada Sorica, aproape de pârtie.', 'Sports equipment rental on Sorica street, close to the slope.'),
    hue: 30, tags: [TAG.sorica, TAG.parking], kit: BASIC, price: 0.85,
  },
  {
    id: 'eskimos-ski-rental-sinaia', name: "Eskimo's Ski Rental", resort: 'Sinaia', town: 'Sinaia',
    address: 'Aleea Telegondolei 4, 106100 Sinaia', lat: 45.3516, lng: 25.5474, mapsUrl: 'https://maps.app.goo.gl/TRZHdhoLP1nXMEtd6', school: false,
    description: L('Închirieri schi și snowboard pe Aleea Telegondolei, la câțiva pași de urcarea spre Cota 1400.', 'Ski and snowboard rental on Aleea Telegondolei, a short walk from the lift up to Cota 1400.'),
    hue: 195, tags: [TAG.gondola, TAG.snowboard], kit: ALL, price: 1,
  },
  {
    id: 'rent-and-go-sinaia', name: 'Rent and Go Sinaia', resort: 'Sinaia', town: 'Sinaia',
    address: 'Aleea Gondolei, 106100 Sinaia', lat: 45.3509, lng: 25.5466, mapsUrl: 'https://maps.app.goo.gl/nKs8yV3KoixNdd818', school: false,
    description: L('Centru de închirieri schi și snowboard lângă telegondola din Sinaia.', 'Ski and snowboard rental centre next to the Sinaia gondola.'),
    hue: 175, tags: [TAG.gondola, TAG.kids], kit: ALL, price: 0.95,
  },
  {
    id: 'carp-sinaia', name: 'Carp – Închirieri Ski Snowboard', resort: 'Sinaia', town: 'Sinaia',
    address: 'Bd. Carol I 28b, parcarea Telecabinei, 106100 Sinaia', lat: 45.3499, lng: 25.5493, mapsUrl: 'https://maps.app.goo.gl/evDfx8JMoSfBEBxD6', school: false,
    description: L('În parcarea Telecabinei, lângă restaurantul Avalanche, în centrul Sinaiei.', 'In the cable car car park, next to the Avalanche restaurant, in central Sinaia.'),
    hue: 220, tags: [TAG.cableCar, TAG.parking], kit: SKI_FOCUS, price: 0.9,
  },
  {
    id: 'centrul-lucian-predeal', name: 'Centrul Lucian', resort: 'Predeal', town: 'Predeal',
    address: 'Str. Teleferic 13b, 505300 Predeal', lat: 45.4993, lng: 25.5852, mapsUrl: 'https://maps.app.goo.gl/m7xXBp2nsuW9byERA', school: false,
    description: L('Închirieri pe strada Teleferic, în zona pârtiilor Clăbucet din Predeal.', 'Rental on Teleferic street, by the Clăbucet slopes in Predeal.'),
    hue: 160, tags: [TAG.clabucet, TAG.kids], kit: BASIC, price: 0.8,
  },
  {
    id: 'interski-poiana', name: 'Interski Poiana Brașov', resort: 'Poiana Brașov', town: 'Brașov',
    address: 'Drumul Sulinar, 500001 Poiana Brașov', lat: 45.5931, lng: 25.5532, mapsUrl: 'https://maps.app.goo.gl/iCjrVk2VK4NRFWWdA', school: true,
    description: L('Închirieri și școală de schi și snowboard în Poiana Brașov.', 'Ski and snowboard rental and school in Poiana Brașov.'),
    hue: 185, tags: [TAG.school, TAG.snowboard], kit: ALL, price: 1.05,
  },
  {
    id: 'ka-ma-poiana', name: 'Centru de Închirieri Ski KA-MA', resort: 'Poiana Brașov', town: 'Brașov',
    address: 'Str. Valea Dragă 1, 500001 Poiana Brașov', lat: 45.5958, lng: 25.5561, mapsUrl: 'https://maps.app.goo.gl/FcKH9dpPnFzTroxo6', school: false,
    description: L('Centru de închirieri ski pe strada Valea Dragă din Poiana Brașov.', 'Ski rental centre on Valea Dragă street in Poiana Brașov.'),
    hue: 210, tags: [TAG.kids, TAG.parking], kit: SKI_FOCUS, price: 1,
  },
  {
    id: 'lets-ski-poiana', name: "Let's Ski Rental & School", resort: 'Poiana Brașov', town: 'Brașov',
    address: 'Poiana lui Neagoe 4A, 500001 Poiana Brașov', lat: 45.5906, lng: 25.5494, mapsUrl: 'https://maps.app.goo.gl/XMbL12YmayXvSLfYA', school: true,
    description: L('Închirieri și școală de schi în Poiana lui Neagoe, Poiana Brașov.', 'Ski rental and school at Poiana lui Neagoe, Poiana Brașov.'),
    hue: 24, tags: [TAG.school, TAG.kids], kit: ALL, price: 1.1,
  },
]

export const SHOPS: Shop[] = SEEDS.map(({ kit, price, ...shop }) => ({
  ...shop,
  equipment: buildCatalogue(shop.id, kit, price),
}))

/** Resorts covered, in the order shown in quick filters. */
export const RESORTS = ['Poiana Brașov', 'Predeal', 'Azuga', 'Sinaia']

/** Mock "you are here" for distance calculations: Brașov city centre. */
export const USER_LOCATION = { lat: 45.6427, lng: 25.5887, label: 'Brașov' }

/** Towns drawn on the fallback map. */
export const MAP_TOWNS = [
  { name: 'Brașov', lat: 45.6427, lng: 25.5887 },
  { name: 'Râșnov', lat: 45.5926, lng: 25.4605 },
  { name: 'Bușteni', lat: 45.4153, lng: 25.5375 },
  { name: 'Sinaia', lat: 45.35, lng: 25.55 },
  { name: 'Predeal', lat: 45.5, lng: 25.575 },
  { name: 'Azuga', lat: 45.4486, lng: 25.5795 },
]
