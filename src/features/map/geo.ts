/**
 * Geometry for the built-in demo map: a simple equirectangular projection
 * (with cos(lat) correction) plus hand-placed terrain, roads and rivers of the
 * Southern Carpathians. Everything is self-contained — no tiles, no images.
 */

export interface LatLng {
  lat: number
  lng: number
}
export interface Pt {
  x: number
  y: number
}

/** Map units per degree of latitude (≈ 111 m per unit). */
const K = 1000
const LAT0 = 45.5
const COS = Math.cos((LAT0 * Math.PI) / 180)
const ORIGIN = { lat: 46.0, lng: 22.5 }

export const project = ({ lat, lng }: LatLng): Pt => ({
  x: (lng - ORIGIN.lng) * COS * K,
  y: (ORIGIN.lat - lat) * K,
})

/** The whole drawable world, in map units (used for background + graticule). */
export const WORLD = (() => {
  const a = project({ lat: 46.35, lng: 21.9 })
  const b = project({ lat: 44.75, lng: 26.6 })
  return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y }
})()

/** Graticule every 0.25°. */
export function graticule() {
  const lines: string[] = []
  for (let lat = 44.75; lat <= 46.35; lat += 0.25) {
    const a = project({ lat, lng: 21.9 })
    const b = project({ lat, lng: 26.6 })
    lines.push(`M${a.x.toFixed(1)} ${a.y.toFixed(1)}H${b.x.toFixed(1)}`)
  }
  for (let lng = 22; lng <= 26.6; lng += 0.25) {
    const a = project({ lat: 46.35, lng })
    const b = project({ lat: 44.75, lng })
    lines.push(`M${a.x.toFixed(1)} ${a.y.toFixed(1)}V${b.y.toFixed(1)}`)
  }
  return lines.join('')
}

/* ---------- smoothing ---------- */

/** Catmull-Rom → cubic Bézier through the given points. */
export function smoothPath(pts: Pt[], closed = false) {
  if (pts.length < 2) return ''
  const n = pts.length
  const at = (i: number) => (closed ? pts[(i + n) % n]! : pts[Math.max(0, Math.min(n - 1, i))]!)
  let d = `M${pts[0]!.x.toFixed(1)} ${pts[0]!.y.toFixed(1)}`
  const segs = closed ? n : n - 1
  for (let i = 0; i < segs; i++) {
    const p0 = at(i - 1)
    const p1 = at(i)
    const p2 = at(i + 1)
    const p3 = at(i + 2)
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 }
    d += `C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return closed ? d + 'Z' : d
}

/* ---------- terrain ---------- */

export interface Range {
  name: string
  center: LatLng
  /** Half-axes in map units. */
  rx: number
  ry: number
  /** Rotation in degrees. */
  rot: number
  seed: number
  /** Number of contour rings. */
  levels: number
}

export const RANGES: Range[] = [
  { name: 'Bucegi', center: { lat: 45.4, lng: 25.455 }, rx: 55, ry: 118, rot: 8, seed: 3, levels: 5 },
  // East side of the Prahova Valley, across from Bucegi (Azuga, Clăbucet).
  { name: 'Baiului', center: { lat: 45.43, lng: 25.66 }, rx: 55, ry: 80, rot: 15, seed: 23, levels: 2 },
  { name: 'Postăvarul', center: { lat: 45.575, lng: 25.545 }, rx: 38, ry: 32, rot: 20, seed: 7, levels: 3 },
  { name: 'Piatra Craiului', center: { lat: 45.53, lng: 25.22 }, rx: 22, ry: 88, rot: 32, seed: 11, levels: 4 },
  { name: 'Făgăraș', center: { lat: 45.6, lng: 24.7 }, rx: 380, ry: 64, rot: -4, seed: 5, levels: 6 },
  { name: 'Cindrel', center: { lat: 45.6, lng: 23.85 }, rx: 105, ry: 82, rot: 10, seed: 13, levels: 4 },
  { name: 'Parâng', center: { lat: 45.37, lng: 23.55 }, rx: 150, ry: 66, rot: -6, seed: 17, levels: 5 },
  { name: 'Retezat', center: { lat: 45.36, lng: 22.88 }, rx: 125, ry: 78, rot: 4, seed: 19, levels: 5 },
]

/** Smaller unnamed hills to fill the gaps between the big ranges. */
export const HILLS: Range[] = [
  { name: '', center: { lat: 45.36, lng: 24.25 }, rx: 90, ry: 50, rot: 0, seed: 29, levels: 2 },
  { name: '', center: { lat: 45.25, lng: 25.1 }, rx: 110, ry: 55, rot: -10, seed: 31, levels: 2 },
  { name: '', center: { lat: 45.46, lng: 23.18 }, rx: 60, ry: 42, rot: 0, seed: 37, levels: 2 },
  { name: '', center: { lat: 45.72, lng: 25.85 }, rx: 70, ry: 55, rot: 0, seed: 41, levels: 2 },
]

function rng(seed: number) {
  let s = seed * 9301 + 49297
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

/**
 * Concentric, slightly irregular rings for one range. Ring 0 is the footprint;
 * higher rings shrink towards an off-centre "summit".
 */
export function rangeRings(r: Range): string[] {
  const rand = rng(r.seed)
  const harmonics = Array.from({ length: 4 }, (_, i) => ({
    k: i + 2,
    a: (0.05 + rand() * 0.07) / (1 + i * 0.4),
    p: rand() * Math.PI * 2,
  }))
  const summit = { x: (rand() - 0.5) * 0.35, y: (rand() - 0.5) * 0.35 }
  const c = project(r.center)
  const rot = (r.rot * Math.PI) / 180
  const N = 40
  const rings: string[] = []
  for (let lvl = 0; lvl <= r.levels; lvl++) {
    const t = lvl / (r.levels + 1)
    const s = 1 - t * 0.92
    const pts: Pt[] = []
    for (let i = 0; i < N; i++) {
      const th = (i / N) * Math.PI * 2
      let m = 1
      for (const h of harmonics) m += h.a * (1 + t * 0.6) * Math.sin(h.k * th + h.p + lvl * 0.35)
      const lx = Math.cos(th) * r.rx * s * m + summit.x * r.rx * t
      const ly = Math.sin(th) * r.ry * s * m + summit.y * r.ry * t
      pts.push({
        x: c.x + lx * Math.cos(rot) - ly * Math.sin(rot),
        y: c.y + lx * Math.sin(rot) + ly * Math.cos(rot),
      })
    }
    rings.push(smoothPath(pts, true))
  }
  return rings
}

/* ---------- roads & rivers ---------- */

const line = (coords: [number, number][]) => smoothPath(coords.map(([lat, lng]) => project({ lat, lng })))

export const ROADS: { d: string; kind: 'main' | 'scenic' }[] = [
  // Brașov – Predeal – Azuga – Sinaia (DN1)
  { d: line([[45.6427, 25.5887], [45.6, 25.62], [45.55, 25.6], [45.5, 25.575], [45.452, 25.565], [45.4, 25.56], [45.35, 25.55], [45.28, 25.55]]), kind: 'main' },
  // Brașov – Poiana Brașov
  { d: line([[45.6427, 25.5887], [45.625, 25.57], [45.6, 25.555]]), kind: 'main' },
  // Brașov – Făgăraș – Sibiu – Păltiniș
  { d: line([[45.6427, 25.5887], [45.7, 25.45], [45.79, 25.25], [45.84, 24.97], [45.83, 24.7], [45.8, 24.4], [45.7983, 24.1256], [45.705, 24.07], [45.66, 23.95]]), kind: 'main' },
  // Sibiu – Petroșani – Straja (stylised)
  { d: line([[45.7983, 24.1256], [45.78, 23.85], [45.7, 23.6], [45.55, 23.42], [45.4125, 23.3733], [45.36, 23.25], [45.3055, 23.2271]]), kind: 'main' },
  // Transalpina (DN67C)
  { d: line([[45.17, 23.67], [45.29, 23.68], [45.36, 23.62], [45.42, 23.735], [45.44, 23.63], [45.55, 23.6], [45.7, 23.6]]), kind: 'scenic' },
]

export const RIVERS: string[] = [
  // Olt
  line([[45.86, 25.78], [45.87, 25.45], [45.85, 25.2], [45.86, 24.95], [45.83, 24.62], [45.78, 24.32], [45.65, 24.27], [45.5, 24.31], [45.3, 24.34], [45.05, 24.37]]),
  // Prahova: from Predeal down the valley past Azuga, Bușteni and Sinaia
  line([[45.505, 25.574], [45.475, 25.566], [45.447, 25.556], [45.415, 25.542], [45.385, 25.537], [45.355, 25.541], [45.31, 25.556], [45.26, 25.585]]),
  // Jiu
  line([[45.43, 23.2], [45.41, 23.37], [45.3, 23.4], [45.15, 23.33], [44.95, 23.3]]),
]
