import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from 'framer-motion'
import { Info, LocateFixed, Maximize2, Minus, Plus } from 'lucide-react'
import type { ShopSummary } from '@/types'
import { cn } from '@/lib/utils'
import { MAP_TOWNS, SHOPS, USER_LOCATION } from '@/mocks/shops'
import { useResolvedTheme, useT } from '@/i18n'
import type { ShopMapProps } from './ShopMap'
import { HILLS, RANGES, RIVERS, ROADS, WORLD, graticule, project, rangeRings, type Pt } from './geo'
import { ClusterPill, ShopInfoCard, ShopPill, UserDot } from './MapParts'

/* ---------- camera ---------- */

/** The camera is the visible width in map units (`span`) around a centre. */
interface Camera {
  cx: MotionValue<number>
  cy: MotionValue<number>
  span: MotionValue<number>
  W: MotionValue<number>
  H: MotionValue<number>
}
interface View {
  cx: number
  cy: number
  span: number
}

const MIN_SPAN = 14
const MAX_SPAN = WORLD.w
const FOCUS_SPAN = 60
const EASE = [0.32, 0.72, 0, 1] as const
const clampSpan = (s: number) => Math.min(MAX_SPAN, Math.max(MIN_SPAN, s))

/* ---------- precomputed terrain ---------- */

const TERRAIN = [...HILLS, ...RANGES].map((r) => ({ range: r, rings: rangeRings(r) }))
const GRATICULE = graticule()
const RANGE_LABELS = RANGES.map((r) => ({ name: r.name, p: project(r.center) }))
const TOWNS = MAP_TOWNS.map((t) => ({ ...t, p: project(t) }))
const USER_P = project(USER_LOCATION)

const PALETTE = {
  light: {
    bg: 'radial-gradient(120% 90% at 30% 10%, #f4f8fb 0%, #e9eff5 55%, #e1e9f1 100%)',
    grid: 'rgba(20,35,63,0.05)',
    glow: '#12a89d',
    glowOpacity: 0.2,
    shade: 'rgba(20,35,63,0.07)',
    ring: (lvl: number, n: number) => `rgba(255,255,255,${0.22 + (0.6 * lvl) / n})`,
    contour: 'rgba(20,35,63,0.11)',
    river: 'rgba(43,169,225,0.5)',
    roadCasing: 'rgba(255,255,255,0.95)',
    road: 'rgba(110,122,142,0.55)',
    scenic: 'rgba(247,131,31,0.75)',
    vignette: 'radial-gradient(120% 100% at 50% 40%, transparent 60%, rgba(20,35,63,0.08) 100%)',
  },
  dark: {
    bg: 'radial-gradient(120% 90% at 30% 10%, #13264a 0%, #0d1b34 55%, #091224 100%)',
    grid: 'rgba(255,255,255,0.04)',
    glow: '#12a89d',
    glowOpacity: 0.22,
    shade: 'rgba(0,0,0,0.22)',
    ring: (lvl: number, n: number) => `rgba(220,236,255,${0.025 + (0.12 * lvl) / n})`,
    contour: 'rgba(255,255,255,0.09)',
    river: 'rgba(43,169,225,0.55)',
    roadCasing: 'rgba(6,14,28,0.55)',
    road: 'rgba(255,255,255,0.22)',
    scenic: 'rgba(247,131,31,0.7)',
    vignette: 'radial-gradient(120% 100% at 50% 40%, transparent 55%, rgba(0,0,0,0.35) 100%)',
  },
}

/* ---------- screen-anchored overlay ---------- */

/** Places HTML at a map point at constant screen size, following the camera. */
function Anchor({
  p,
  cam,
  z = 1,
  align = 'bottom',
  children,
  className,
}: {
  p: Pt
  cam: Camera
  z?: number
  align?: 'bottom' | 'center'
  children: ReactNode
  className?: string
}) {
  const x = useTransform([cam.cx, cam.span, cam.W], ([cx, span, W]: number[]) => ((p.x - cx!) * W!) / span! + W! / 2)
  const y = useTransform(
    [cam.cy, cam.span, cam.W, cam.H],
    ([cy, span, W, H]: number[]) => ((p.y - cy!) * W!) / span! + H! / 2,
  )
  return (
    <motion.div className={cn('absolute top-0 left-0', className)} style={{ x, y, zIndex: z }}>
      <div className={align === 'bottom' ? '-translate-x-1/2 -translate-y-full' : '-translate-x-1/2 -translate-y-1/2'}>
        {children}
      </div>
    </motion.div>
  )
}

/* ---------- clustering ---------- */

interface Group {
  key: string
  p: Pt
  members: ShopSummary[]
}

function groupShops(shops: ShopSummary[], scale: number, keepApart: (string | null)[]): Group[] {
  const groups: (Group & { anchor: Pt })[] = []
  const sorted = [...shops].sort((a, b) => a.priceFrom - b.priceFrom)
  for (const shop of sorted) {
    const p = project(shop)
    const solo = keepApart.includes(shop.id)
    const g = solo
      ? undefined
      : groups.find(
          (g) =>
            !keepApart.includes(g.members[0]!.id) &&
            Math.abs(g.anchor.x - p.x) * scale < 78 &&
            Math.abs(g.anchor.y - p.y) * scale < 36,
        )
    if (g) g.members.push(shop)
    else groups.push({ key: shop.id, p, anchor: p, members: [shop] })
  }
  return groups.map((g) => {
    if (g.members.length === 1) return g
    const pts = g.members.map((m) => project(m))
    return {
      key: g.members
        .map((m) => m.id)
        .sort()
        .join('+'),
      members: g.members,
      p: { x: pts.reduce((s, q) => s + q.x, 0) / pts.length, y: pts.reduce((s, q) => s + q.y, 0) / pts.length },
    }
  })
}

/* ---------- component ---------- */

export function DemoShopMap({ shops, selectedId, hoveredId, onSelect, onHover, className }: ShopMapProps) {
  const theme = useResolvedTheme()
  const t = useT()
  const pal = PALETTE[theme]

  const rootRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })

  const init = project(USER_LOCATION)
  const cam: Camera = {
    cx: useMotionValue(init.x),
    cy: useMotionValue(init.y),
    span: useMotionValue(900),
    W: useMotionValue(1),
    H: useMotionValue(1),
  }
  const { cx, cy, span, W, H } = cam

  /* viewBox follows the camera without re-rendering React. */
  const viewBox = useTransform(
    [cx, cy, span, W, H],
    ([x, y, s, w, h]: number[]) => `${x! - s! / 2} ${y! - (s! * h!) / w! / 2} ${s} ${(s! * h!) / w!}`,
  )
  useMotionValueEvent(viewBox, 'change', (v) => svgRef.current?.setAttribute('viewBox', v))

  /* Re-render (for clustering) only when the zoom crosses a step. */
  const [, setZoomStep] = useState(0)
  useMotionValueEvent(span, 'change', (v) => setZoomStep(Math.round(Math.log2(v) * 5)))

  /* ---- camera moves ---- */
  const anim = useRef<AnimationPlaybackControls | null>(null)
  const flyTo = useCallback(
    (t: View, duration = 0.9) => {
      anim.current?.stop()
      const target = { ...t, span: clampSpan(t.span) }
      if (duration === 0) {
        cx.set(target.cx)
        cy.set(target.cy)
        span.set(target.span)
        return
      }
      const from = { cx: cx.get(), cy: cy.get(), span: span.get() }
      anim.current = animate(0, 1, {
        duration,
        ease: EASE,
        onUpdate: (k) => {
          cx.set(from.cx + (target.cx - from.cx) * k)
          cy.set(from.cy + (target.cy - from.cy) * k)
          span.set(from.span * Math.pow(target.span / from.span, k))
        },
      })
    },
    [cx, cy, span],
  )

  /** View that fits the given points, leaving room for pills above them. */
  const fitView = useCallback(
    (pts: Pt[], minSpan = 40): View | null => {
      const w = W.get()
      const h = H.get()
      if (pts.length === 0 || w < 10 || h < 10) return null
      const xs = pts.map((p) => p.x)
      const ys = pts.map((p) => p.y)
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
      const padX = Math.min(110, w * 0.2)
      const padTop = Math.min(80, h * 0.2)
      const padBottom = Math.min(56, h * 0.15)
      const sx = (w - 2 * padX) / Math.max(x1 - x0, 1e-6)
      const sy = (h - padTop - padBottom) / Math.max(y1 - y0, 1e-6)
      const s = w / clampSpan(Math.max(w / Math.min(sx, sy), minSpan))
      return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 - (padTop - padBottom) / 2 / s, span: w / s }
    },
    [W, H],
  )

  /** Centre a shop a little below the middle so its info card fits above. */
  const focusView = useCallback(
    (p: Pt): View => {
      const s0 = Math.min(span.get(), FOCUS_SPAN)
      const scale = W.get() / s0
      const lift = Math.min(100, H.get() * 0.22)
      return { cx: p.x, cy: p.y - lift / scale, span: s0 }
    },
    [span, W, H],
  )

  const fitAll = useCallback(
    (duration = 0.9) => {
      const list = shops.length ? shops : SHOPS
      const v = fitView(list.map((s) => project(s)))
      if (v) flyTo(v, duration)
    },
    [shops, fitView, flyTo],
  )

  /* ---- size ---- */
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect
      W.set(Math.max(1, width))
      H.set(Math.max(1, height))
      setSize({ w: width, h: height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [W, H])

  const ready = size.w > 10 && size.h > 10
  const selectedRef = useRef(selectedId)
  selectedRef.current = selectedId
  const shopsRef = useRef(shops)
  shopsRef.current = shops
  const first = useRef(true)

  /* Fit to the result list whenever it changes (or on first layout). */
  const shopsKey = shops.map((s) => s.id).join('|')
  useEffect(() => {
    if (!ready) return
    const instant = first.current
    first.current = false
    const sel = shopsRef.current.find((s) => s.id === selectedRef.current)
    if (sel) {
      flyTo(focusView(project(sel)), instant ? 0 : 0.9)
      return
    }
    fitAll(instant ? 0 : 0.9)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopsKey, ready])

  /* Fly to the selected shop. */
  useEffect(() => {
    if (!ready || first.current || !selectedId) return
    const sel = shopsRef.current.find((s) => s.id === selectedId)
    if (sel) flyTo(focusView(project(sel)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId])

  /* ---- gestures: drag to pan, wheel to zoom around the cursor ---- */
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null)
  const clampCenter = (x: number, y: number) => ({
    x: Math.min(WORLD.x + WORLD.w, Math.max(WORLD.x, x)),
    y: Math.min(WORLD.y + WORLD.h, Math.max(WORLD.y, y)),
  })

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      anim.current?.stop()
      const rect = el.getBoundingClientRect()
      const mx = e.clientX - rect.left - W.get() / 2
      const my = e.clientY - rect.top - H.get() / 2
      const s1 = W.get() / span.get()
      const wx = cx.get() + mx / s1
      const wy = cy.get() + my / s1
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1) * (e.ctrlKey ? 3 : 1)
      const next = clampSpan(span.get() * Math.exp(delta * 0.0022))
      const s2 = W.get() / next
      const c = clampCenter(wx - mx / s2, wy - my / s2)
      span.set(next)
      cx.set(c.x)
      cy.set(c.y)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [cx, cy, span, W, H])

  const zoomBy = (f: number) => flyTo({ cx: cx.get(), cy: cy.get(), span: span.get() * f }, 0.45)

  /* ---- markers ---- */
  const scale = ready ? size.w / span.get() : 1
  const groups = useMemo(
    () => groupShops(shops, scale, [selectedId]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shops, Math.round(Math.log2(scale) * 5), selectedId],
  )
  const selected = shops.find((s) => s.id === selectedId) ?? null

  const strokeW = { 'vectorEffect': 'non-scaling-stroke' } as const

  return (
    <div
      ref={rootRef}
      role="application"
      aria-label={t('Harta centrelor de închirieri schi', 'Map of ski rental shops')}
      className={cn(
        'relative h-full w-full cursor-grab touch-none overflow-hidden rounded-[inherit] select-none active:cursor-grabbing',
        className,
      )}
      style={{ background: pal.bg }}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        anim.current?.stop()
        drag.current = { x: e.clientX, y: e.clientY, cx: cx.get(), cy: cy.get(), moved: false }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d) return
        const dx = e.clientX - d.x
        const dy = e.clientY - d.y
        if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true
        const s = W.get() / span.get()
        const c = clampCenter(d.cx - dx / s, d.cy - dy / s)
        cx.set(c.x)
        cy.set(c.y)
      }}
      onPointerUp={() => {
        const d = drag.current
        drag.current = null
        if (d && !d.moved && selectedRef.current) onSelect(null)
      }}
      onPointerCancel={() => (drag.current = null)}
    >
      {/* Terrain */}
      <svg
        ref={svgRef}
        viewBox={viewBox.get()}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 size-full"
        aria-hidden
      >
        <defs>
          <radialGradient id="rz-glow">
            <stop offset="0%" stopColor={pal.glow} stopOpacity={pal.glowOpacity} />
            <stop offset="70%" stopColor={pal.glow} stopOpacity={pal.glowOpacity * 0.35} />
            <stop offset="100%" stopColor={pal.glow} stopOpacity={0} />
          </radialGradient>
        </defs>

        <path d={GRATICULE} fill="none" stroke={pal.grid} strokeWidth={1} style={strokeW} />

        {/* Soft glow under each range, then a shaded footprint, then snowier rings. */}
        {TERRAIN.map(({ range, rings }, i) => {
          const c = project(range.center)
          return (
            <g key={i}>
              <ellipse
                cx={c.x}
                cy={c.y}
                rx={range.rx * 1.7}
                ry={range.ry * 1.9}
                fill="url(#rz-glow)"
                transform={`rotate(${range.rot} ${c.x} ${c.y})`}
              />
              <path d={rings[0]} fill={pal.shade} transform="translate(5 7)" />
              {rings.map((d, lvl) => (
                <path
                  key={lvl}
                  d={d}
                  fill={pal.ring(lvl, rings.length)}
                  stroke={pal.contour}
                  strokeWidth={lvl === 0 ? 1 : 0.75}
                  style={strokeW}
                />
              ))}
            </g>
          )
        })}

        {RIVERS.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={pal.river} strokeWidth={1.75} strokeLinecap="round" style={strokeW} />
        ))}

        {ROADS.filter((r) => r.kind === 'main').map((r, i) => (
          <path key={`c${i}`} d={r.d} fill="none" stroke={pal.roadCasing} strokeWidth={4} strokeLinecap="round" style={strokeW} />
        ))}
        {ROADS.map((r, i) => (
          <path
            key={i}
            d={r.d}
            fill="none"
            stroke={r.kind === 'scenic' ? pal.scenic : pal.road}
            strokeWidth={r.kind === 'scenic' ? 1.75 : 1.5}
            strokeDasharray={r.kind === 'scenic' ? '5 5' : undefined}
            strokeLinecap="round"
            style={strokeW}
          />
        ))}
      </svg>

      <div className="pointer-events-none absolute inset-0" style={{ background: pal.vignette }} />

      {/* Labels & markers at constant screen size */}
      {ready && (
        <div className="absolute inset-0">
          {RANGE_LABELS.map((l) => (
            <Anchor key={l.name} p={l.p} cam={cam} align="center" z={0} className="pointer-events-none">
              <span className="block text-[10px] font-semibold tracking-[0.2em] whitespace-nowrap text-muted/70 uppercase italic">
                {l.name}
              </span>
            </Anchor>
          ))}

          {TOWNS.filter((town) => town.name !== USER_LOCATION.label).map((town) => (
            <Anchor key={town.name} p={town.p} cam={cam} align="center" z={1} className="pointer-events-none">
              {/* Label sits under the dot: shop pills rise above their point, so they never cover it. */}
              <span className="relative flex flex-col items-center">
                <span className="size-2 rounded-full bg-white shadow-[0_0_0_2px_rgba(20,35,63,0.55)] dark:bg-navy dark:shadow-[0_0_0_2px_rgba(255,255,255,0.6)]" />
                <span className="absolute top-3 text-[11px] font-medium whitespace-nowrap text-ink/80 [text-shadow:0_1px_2px_var(--canvas)]">
                  {town.name}
                </span>
              </span>
            </Anchor>
          ))}

          <Anchor p={USER_P} cam={cam} align="center" z={2}>
            <UserDot label={`${USER_LOCATION.label} · ${t('tu', 'you')}`} />
          </Anchor>

          {groups.map((g) => {
            const ids = g.members.map((m) => m.id)
            const isSel = ids.includes(selectedId ?? '')
            const isHover = ids.includes(hoveredId ?? '')
            const active = isSel || isHover
            if (g.members.length === 1) {
              const shop = g.members[0]!
              return (
                <Anchor key={g.key} p={g.p} cam={cam} z={isSel ? 40 : isHover ? 30 : 10}>
                  <ShopPill
                    shop={shop}
                    active={active}
                    onClick={() => onSelect(shop.id)}
                    onHover={(h) => onHover?.(h ? shop.id : null)}
                  />
                </Anchor>
              )
            }
            return (
              <Anchor key={g.key} p={g.p} cam={cam} z={active ? 30 : 12}>
                <ClusterPill
                  count={g.members.length}
                  priceFrom={Math.min(...g.members.map((m) => m.priceFrom))}
                  active={active}
                  onClick={() => {
                    const v = fitView(
                      g.members.map((m) => project(m)),
                      MIN_SPAN,
                    )
                    if (v) flyTo(v)
                  }}
                />
              </Anchor>
            )
          })}

          <AnimatePresence>
            {selected && (
              <Anchor key={selected.id} p={project(selected)} cam={cam} z={50}>
                <div className="pb-12">
                  <ShopInfoCard shop={selected} onClose={() => onSelect(null)} />
                </div>
              </Anchor>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Controls */}
      <div
        className="glass-strong sheen absolute right-3 bottom-3 z-[60] flex flex-col overflow-hidden rounded-2xl"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <ControlButton label={t('Apropie', 'Zoom in')} onClick={() => zoomBy(1 / 1.8)}>
          <Plus className="size-4" />
        </ControlButton>
        <span className="mx-2 h-px bg-line" />
        <ControlButton label={t('Depărtează', 'Zoom out')} onClick={() => zoomBy(1.8)}>
          <Minus className="size-4" />
        </ControlButton>
        <span className="mx-2 h-px bg-line" />
        <ControlButton label={t('Arată toate centrele', 'Fit all shops')} onClick={() => fitAll()}>
          <Maximize2 className="size-[15px]" />
        </ControlButton>
        <span className="mx-2 h-px bg-line" />
        <ControlButton
          label={t('Locația mea', 'Show my location')}
          onClick={() => flyTo({ cx: USER_P.x, cy: USER_P.y, span: Math.min(span.get(), 160) })}
        >
          <LocateFixed className="size-4" />
        </ControlButton>
      </div>

      {/* Demo badge */}
      <div
        className="glass absolute bottom-3 left-3 z-[60] flex h-7 max-w-[calc(100%-5rem)] items-center gap-1.5 rounded-full px-2.5 text-[11px] text-muted"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <Info className="size-3.5 shrink-0 text-teal" />
        <span className="truncate">
          <span className="font-medium text-ink">{t('Hartă demo', 'Demo map')}</span> ·{' '}
          {t('adaugă o cheie Google Maps pentru harta reală', 'add a Google Maps key for live maps')}
        </span>
      </div>
    </div>
  )
}

function ControlButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.88 }}
      onClick={onClick}
      className="grid size-9 cursor-pointer place-items-center text-ink/80 transition-colors hover:bg-black/5 hover:text-ink dark:hover:bg-white/10"
    >
      {children}
    </motion.button>
  )
}
