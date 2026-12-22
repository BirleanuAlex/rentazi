import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, type Variants } from 'framer-motion'
import {
  ArrowRight,
  CalendarCheck,
  ClipboardList,
  MapPin,
  Mountain,
  PackageCheck,
  Ruler,
  Search,
  Send,
  Snowflake,
  Store,
  Users,
} from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Field'
import { Avatar } from '@/components/ui/misc'
import { LangSwitch, ThemeToggle } from '@/components/layout/Switches'
import { useSession } from '@/store/session'
import { RESORTS, SHOPS } from '@/mocks/shops'
import { useT, type T } from '@/i18n'
import { cn } from '@/lib/utils'

const EASE = [0.32, 0.72, 0, 1] as const

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
}

const item: Variants = {
  hidden: { opacity: 0, y: 18, filter: 'blur(6px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.7, ease: EASE } },
}

const RESORT_COUNT = RESORTS.length
const SCHOOL_COUNT = SHOPS.filter((s) => s.school).length

const SHOP_OPTIONS = SHOPS.map((s) => ({ value: s.id, label: s.name }))

export function Welcome() {
  const navigate = useNavigate()
  const t = useT()
  const { role, profile, businessShopId, signIn } = useSession()
  const [shopId, setShopId] = useState(() =>
    SHOPS.some((s) => s.id === businessShopId) ? businessShopId : (SHOPS[0]?.id ?? ''),
  )

  const currentShop = SHOPS.find((s) => s.id === businessShopId)
  const resumeName =
    role === 'skier'
      ? profile.name
      : role === 'business'
        ? (currentShop?.name ?? t('centrul tău', 'your shop'))
        : null
  const steps = stepsFor(t)

  const enterSkier = () => {
    signIn('skier')
    navigate('/explore')
  }
  const enterBusiness = () => {
    signIn('business', shopId)
    navigate('/business')
  }
  const resume = () => navigate(role === 'business' ? '/business' : '/explore')

  return (
    <div className="relative min-h-dvh overflow-x-hidden">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 pt-5 sm:px-6 sm:pt-7"
      >
        <div className="flex items-center gap-2.5">
          <img src="./logo-mark.png" alt="" className="h-8 w-auto" draggable={false} />
          <span className="text-[17px] font-semibold tracking-tight">
            Renta<span className="text-sunset">Zi</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="glass hidden h-9 items-center gap-2 rounded-full px-3.5 text-xs font-medium text-muted sm:inline-flex">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal/60" />
              <span className="relative inline-flex size-2 rounded-full bg-teal" />
            </span>
            {t('Demo · date de test', 'Demo · sample data')}
          </span>
          <LangSwitch />
          <ThemeToggle className="glass" />
        </div>
      </motion.header>

      <motion.main
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto w-full max-w-6xl px-4 pt-12 pb-12 sm:px-6 sm:pt-20"
      >
        {/* Hero */}
        <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <motion.div variants={item} className="relative mb-7">
            <div className="absolute inset-0 -z-10 scale-150 rounded-full bg-gradient-to-br from-teal/30 via-sky/20 to-sunset/25 blur-3xl" />
            <div className="glass-strong sheen grid size-24 place-items-center rounded-[30px] sm:size-28">
              <img src="./logo-mark.png" alt="RentaZi" className="h-14 w-auto sm:h-16" draggable={false} />
            </div>
          </motion.div>

          <motion.div variants={item} className="flex flex-col items-center gap-1">
            <span className="text-2xl font-semibold tracking-tight sm:text-[28px]">
              Renta<span className="text-sunset">Zi</span>
            </span>
            <span className="text-[11px] font-medium tracking-[0.28em] text-muted uppercase">
              {t('Experiențe outdoor', 'Outdoor experiences')}
            </span>
          </motion.div>

          <motion.span variants={item} className="mt-5 inline-flex sm:hidden">
            <span className="glass inline-flex h-7 items-center gap-2 rounded-full px-3 text-[11px] font-medium text-muted">
              <span className="size-1.5 rounded-full bg-teal" />
              {t('Demo · date de test', 'Demo · sample data')}
            </span>
          </motion.span>

          <motion.h1
            variants={item}
            className="mt-8 text-[40px] leading-[1.04] font-semibold tracking-[-0.035em] text-balance sm:text-6xl md:text-[68px]"
          >
            {t('Echipamentul de schi, rezervat', 'Ski gear, booked')}{' '}
            <span className="bg-gradient-to-r from-teal via-sky to-teal bg-clip-text text-transparent">
              {t('înainte să ajungi la pârtie.', 'before you reach the slope.')}
            </span>
          </motion.h1>

          <motion.p variants={item} className="mt-5 max-w-xl text-[17px] leading-relaxed text-muted text-pretty sm:text-lg">
            {t(
              'Schiorii găsesc un centru de închirieri, își trimit măsurile și rezervă perechea potrivită într-un minut. Centrele primesc cereri ordonate și știu mereu ce pereche e închiriată și cui.',
              'Skiers find a rental shop, share their measurements and reserve the right pair in a minute. Shops get organised requests and always know which pair is out, and with whom.',
            )}
          </motion.p>

          {resumeName && (
            <motion.button
              variants={item}
              type="button"
              onClick={resume}
              whileTap={{ scale: 0.97 }}
              className="glass group mt-7 inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-full pr-4 pl-1.5 text-sm font-medium transition hover:shadow-lg"
            >
              <Avatar name={resumeName} size={32} />
              <span>
                {t('Continuă ca', 'Continue as')} <span className="font-semibold">{resumeName}</span>
              </span>
              <ArrowRight className="size-4 text-muted transition-transform group-hover:translate-x-0.5" />
            </motion.button>
          )}
        </section>

        {/* Role cards */}
        <section className="mx-auto mt-14 grid max-w-5xl gap-4 sm:mt-16 md:grid-cols-2 md:gap-5">
          <motion.div variants={item}>
            <RoleCard
              accent="teal"
              icon={<Snowflake className="size-6" />}
              eyebrow={t('Pentru schiori și snowboarderi', 'For skiers & riders')}
              title={t('Intră ca schior', 'Continue as Skier')}
              body={t(
                'Rezervă schiuri sau snowboard pe măsura ta, pregătite când ajungi.',
                'Reserve skis or a snowboard sized to you, ready when you arrive.',
              )}
              features={[
                { icon: <Search className="size-4" />, text: t('Caută centre de închirieri după stațiune', 'Search rental shops by resort') },
                { icon: <MapPin className="size-4" />, text: t('Toate centrele pe hartă', 'See every shop on the map') },
                { icon: <Ruler className="size-4" />, text: t('Mărimi după profilul tău', 'Sizing from your profile') },
                { icon: <Send className="size-4" />, text: t('Trimite o cerere de rezervare', 'Request a reservation') },
              ]}
            >
              <Button variant="accent" size="lg" className="w-full" onClick={enterSkier}>
                {t('Caută centre', 'Explore shops')}
                <ArrowRight className="size-4" />
              </Button>
            </RoleCard>
          </motion.div>

          <motion.div variants={item}>
            <RoleCard
              accent="sky"
              icon={<Store className="size-6" />}
              eyebrow={t('Pentru centrele de închirieri', 'For rental shops')}
              title={t('Intră ca centru de închirieri', 'Continue as Rental Shop')}
              body={t(
                'Un singur panou, simplu, pentru cereri, echipamente și clienți.',
                'One calm dashboard for requests, fleet and customers.',
              )}
              features={[
                { icon: <ClipboardList className="size-4" />, text: t('Cereri de rezervare primite', 'Incoming reservation requests') },
                { icon: <PackageCheck className="size-4" />, text: t('Stoc pe mărimi, în timp real', 'Live inventory by size') },
                { icon: <Users className="size-4" />, text: t('Cine are fiecare pereche și până când', 'Who has which pair, until when') },
                { icon: <CalendarCheck className="size-4" />, text: t('Ridicări și predări', 'Pick-ups and returns') },
              ]}
            >
              <div className="flex w-full flex-col gap-2.5 sm:flex-row">
                <div className="min-w-0 flex-1">
                  <Select
                    aria-label={t('Alege centrul tău', 'Choose your shop')}
                    value={shopId}
                    onChange={(e) => setShopId(e.target.value)}
                    options={SHOP_OPTIONS}
                    className="h-13 rounded-full pl-5"
                  />
                </div>
                <Button variant="primary" size="lg" onClick={enterBusiness}>
                  {t('Deschide panoul', 'Open dashboard')}
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </RoleCard>
          </motion.div>
        </section>

        {/* Trust strip */}
        <motion.section variants={item} className="mx-auto mt-6 max-w-5xl">
          <GlassCard className="grid grid-cols-2 gap-y-5 px-5 py-5 sm:grid-cols-4 sm:px-8">
            <TrustStat
              icon={<Store className="size-4" />}
              value={String(SHOPS.length)}
              label={t('Centre de închirieri', 'Rental shops')}
            />
            <TrustStat icon={<Mountain className="size-4" />} value={String(RESORT_COUNT)} label={t('Stațiuni', 'Resorts')} />
            <TrustStat
              icon={<Snowflake className="size-4" />}
              value={String(SCHOOL_COUNT)}
              label={t('Au și școală de schi', 'Also run a ski school')}
            />
            <TrustStat
              icon={<PackageCheck className="size-4" />}
              value={t('Fără cozi', 'No queues')}
              label={t('Echipament pregătit la ridicare', 'Gear ready at pick-up')}
            />
          </GlassCard>
        </motion.section>

        {/* How it works */}
        <section className="mx-auto mt-20 max-w-5xl">
          <motion.div variants={item} className="mb-7 text-center">
            <p className="text-[13px] font-medium tracking-wide text-teal-600 dark:text-teal">{t('Cum funcționează', 'How it works')}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              {t('Trei pași până la telescaun.', 'Three steps to the lift.')}
            </h2>
          </motion.div>
          <div className="grid gap-4 md:grid-cols-3">
            {steps.map((s, i) => (
              <motion.div key={s.title} variants={item}>
                <GlassCard className="h-full p-6">
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        'grid size-11 place-items-center rounded-2xl text-white shadow-lg',
                        s.tone,
                      )}
                    >
                      {s.icon}
                    </span>
                    <span className="text-5xl font-semibold tracking-tighter text-ink/[0.07] dark:text-white/[0.07]">
                      0{i + 1}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight">{s.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{s.body}</p>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <motion.footer
          variants={item}
          className="mx-auto mt-20 flex max-w-5xl flex-col items-center justify-between gap-3 border-t border-line pt-6 text-[13px] text-muted sm:flex-row"
        >
          <span>
            © 2026 Renta<span className="text-sunset">Zi</span> · {t('Experiențe outdoor', 'Outdoor experiences')}
          </span>
          <span className="text-center sm:text-right">
            {t(
              'Demo interactiv · centre reale, catalog și prețuri orientative',
              'Interactive demo · real shops, sample catalogue and prices',
            )}
          </span>
        </motion.footer>
      </motion.main>
    </div>
  )
}

const stepsFor = (t: T) => [
  {
    title: t('Găsește un centru', 'Find a shop'),
    body: t(
      'Caută după stațiune sau pe hartă și compară echipamentele și prețurile.',
      'Search by resort or browse the map to compare gear and prices.',
    ),
    icon: <Search className="size-5" />,
    tone: 'bg-gradient-to-br from-[#19b8ac] to-teal-600 shadow-teal/30',
  },
  {
    title: t('Trimite-ți măsurile', 'Send your measurements'),
    body: t(
      'Înălțimea, greutatea, mărimea la clăpari și nivelul pleacă odată cu cererea, ca centrul să-ți pregătească echipamentul potrivit.',
      'Height, weight, shoe size and level travel with your request, so the shop can prepare the right fit.',
    ),
    icon: <Ruler className="size-5" />,
    tone: 'bg-gradient-to-br from-[#4cc0f0] to-[#1a8cc0] shadow-sky/30',
  },
  {
    title: t('Ridici și pleci pe pârtie', 'Pick up and ride'),
    body: t(
      'Echipamentul te așteaptă la tejghea. Sari peste coadă și mergi direct la telescaun.',
      'Your gear is waiting at the counter. Skip the queue and head straight for the lift.',
    ),
    icon: <Mountain className="size-5" />,
    tone: 'bg-gradient-to-br from-[#ff9a3c] to-sunset-600 shadow-sunset/30',
  },
]

function RoleCard({
  accent,
  icon,
  eyebrow,
  title,
  body,
  features,
  children,
}: {
  accent: 'teal' | 'sky'
  icon: ReactNode
  eyebrow: string
  title: string
  body: string
  features: { icon: ReactNode; text: string }[]
  children: ReactNode
}) {
  return (
    <GlassCard
      strong
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      className="relative flex h-full flex-col overflow-hidden rounded-[30px] p-6 sm:p-8"
    >
      <div
        className={cn(
          'pointer-events-none absolute -top-24 -right-24 size-64 rounded-full opacity-60 blur-3xl',
          accent === 'teal' ? 'bg-teal/25' : 'bg-sky/25',
        )}
      />
      <div className="relative flex items-start gap-4">
        <span
          className={cn(
            'grid size-13 shrink-0 place-items-center rounded-[18px] text-white shadow-lg',
            accent === 'teal'
              ? 'bg-gradient-to-br from-[#19b8ac] to-teal-600 shadow-teal/30'
              : 'bg-gradient-to-br from-[#4cc0f0] to-[#1a8cc0] shadow-sky/30',
          )}
        >
          {icon}
        </span>
        <div>
          <p className="text-[13px] font-medium text-muted">{eyebrow}</p>
          <h2 className="mt-0.5 text-2xl font-semibold tracking-[-0.025em]">{title}</h2>
        </div>
      </div>
      <p className="relative mt-4 text-[15px] leading-relaxed text-muted">{body}</p>
      <ul className="relative mt-5 grid gap-2.5 sm:grid-cols-2">
        {features.map((f) => (
          <li key={f.text} className="flex items-center gap-2.5 text-sm">
            <span
              className={cn(
                'grid size-7 shrink-0 place-items-center rounded-full',
                accent === 'teal' ? 'bg-teal/12 text-teal-600 dark:text-teal' : 'bg-sky/12 text-[#1a8cc0] dark:text-sky',
              )}
            >
              {f.icon}
            </span>
            {f.text}
          </li>
        ))}
      </ul>
      <div className="relative mt-auto pt-7">{children}</div>
    </GlassCard>
  )
}

function TrustStat({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div className="flex items-center gap-3 sm:justify-center">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-teal/10 text-teal-600 dark:text-teal">
        {icon}
      </span>
      <div className="leading-tight">
        <div className="text-lg font-semibold tracking-tight">{value}</div>
        <div className="text-xs text-muted">{label}</div>
      </div>
    </div>
  )
}
