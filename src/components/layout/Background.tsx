/** Soft brand-coloured light behind the glass, plus a faint mountain horizon. */
export function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#f4f8fc] via-[#eef3f8] to-[#e7eef6] dark:from-[#0b1730] dark:via-[#0a1426] dark:to-[#08101f]" />
      <div className="absolute -top-40 -left-32 size-[620px] rounded-full bg-teal/25 blur-[120px] dark:bg-teal/20" />
      <div className="absolute top-10 right-[-180px] size-[560px] rounded-full bg-sky/25 blur-[120px] dark:bg-sky/15" />
      <div className="absolute bottom-[-220px] left-1/3 size-[520px] rounded-full bg-sunset/20 blur-[130px] dark:bg-sunset/10" />
      <svg className="absolute inset-x-0 bottom-0 h-[38vh] w-full opacity-[0.55] dark:opacity-30" viewBox="0 0 1440 400" preserveAspectRatio="none">
        <defs>
          <linearGradient id="bg-m1" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#2BA9E1" stopOpacity="0.18" />
            <stop offset="1" stopColor="#2BA9E1" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="bg-m2" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#12A89D" stopOpacity="0.16" />
            <stop offset="1" stopColor="#12A89D" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 260 L160 150 L260 210 L420 80 L560 200 L700 120 L860 230 L1010 110 L1160 200 L1300 140 L1440 220 L1440 400 L0 400Z" fill="url(#bg-m1)" />
        <path d="M0 320 L200 220 L340 290 L520 190 L680 300 L860 210 L1040 300 L1220 230 L1440 300 L1440 400 L0 400Z" fill="url(#bg-m2)" />
      </svg>
    </div>
  )
}
