import { cn } from '@/lib/utils'

/** Generated mountain illustration, so the demo needs no stock photos. */
export function ShopArt({ hue, seed, className }: { hue: number; seed: string; className?: string }) {
  const s = [...seed].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7)
  const r = (k: number, span: number) => ((s * (k + 3) * 17) % 100) / 100 * span
  const peak1 = 40 + r(1, 30)
  const peak2 = 30 + r(2, 30)
  const id = `art-${seed}`
  return (
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className={cn('block', className)}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`hsl(${hue} 70% 62%)`} />
          <stop offset="1" stopColor={`hsl(${(hue + 30) % 360} 80% 86%)`} />
        </linearGradient>
        <linearGradient id={`${id}-m1`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`hsl(${hue} 35% 40%)`} />
          <stop offset="1" stopColor={`hsl(${hue} 40% 28%)`} />
        </linearGradient>
        <linearGradient id={`${id}-m2`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor={`hsl(${hue} 30% 88%)`} />
        </linearGradient>
      </defs>
      <rect width="400" height="240" fill={`url(#${id}-sky)`} />
      <circle cx={260 + r(3, 100)} cy={60 + r(4, 20)} r="22" fill="#F7831F" opacity="0.85" />
      <path d={`M0 170 L${70 + r(5, 40)} ${peak2 + 50} L170 150 L${250 + r(6, 40)} ${peak1 + 20} L400 160 L400 240 L0 240Z`} fill={`url(#${id}-m1)`} opacity="0.9" />
      <path d={`M${50 + r(5, 40)} ${peak2 + 85} L${70 + r(5, 40)} ${peak2 + 50} L${95 + r(5, 40)} ${peak2 + 90} L${80 + r(5, 40)} ${peak2 + 80}Z`} fill="#fff" opacity="0.85" />
      <path d={`M${228 + r(6, 40)} ${peak1 + 55} L${250 + r(6, 40)} ${peak1 + 20} L${276 + r(6, 40)} ${peak1 + 60} L${258 + r(6, 40)} ${peak1 + 48}Z`} fill="#fff" opacity="0.9" />
      <path d="M0 210 C 80 180, 160 200, 220 185 S 340 175, 400 195 L400 240 L0 240Z" fill={`url(#${id}-m2)`} />
      <path d="M120 240 C 170 215, 210 205, 260 200" stroke={`hsl(${hue} 30% 80%)`} strokeWidth="2" fill="none" strokeDasharray="4 6" />
    </svg>
  )
}
