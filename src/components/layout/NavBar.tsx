import { AnimatePresence, motion } from 'framer-motion'
import { Boxes, CalendarCheck, Compass, Inbox, LogOut, MonitorSmartphone, RotateCcw, Store, User, ArrowLeftRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Avatar } from '@/components/ui/misc'
import { resetDemoData } from '@/api/reservations'
import { useT } from '@/i18n'
import type { Localized } from '@/types'
import { shopName } from '@/api/shops'
import { cn } from '@/lib/utils'
import { useSession } from '@/store/session'
import { toast } from '@/store/toast'
import { Logo } from './Logo'
import { LangSwitch, ThemeToggle } from './Switches'

const SKIER_LINKS: { to: string; label: Localized; icon: typeof User }[] = [
  { to: '/explore', label: { ro: 'Explorează', en: 'Explore' }, icon: Compass },
  { to: '/reservations', label: { ro: 'Rezervări', en: 'Reservations' }, icon: CalendarCheck },
  { to: '/profile', label: { ro: 'Profil', en: 'Profile' }, icon: User },
]
const BUSINESS_LINKS: typeof SKIER_LINKS = [
  { to: '/business', label: { ro: 'Cereri', en: 'Requests' }, icon: Inbox },
  { to: '/business/inventory', label: { ro: 'Inventar', en: 'Inventory' }, icon: Boxes },
]

export function NavBar() {
  const { role, profile, businessShopId, theme, setTheme, signIn, signOut } = useSession()
  const t = useT()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const links = role === 'business' ? BUSINESS_LINKS : SKIER_LINKS
  const who = role === 'business' ? shopName(businessShopId) : profile.name

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setMenu(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const switchRole = () => {
    setMenu(false)
    if (role === 'business') {
      signIn('skier')
      navigate('/explore')
    } else {
      signIn('business')
      navigate('/business')
    }
  }

  return (
    <>
      {/* Top bar */}
      <header className="fixed inset-x-0 top-0 z-40 flex justify-center px-3 pt-3 sm:pt-4">
        <motion.nav
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="glass-strong sheen flex h-14 w-full max-w-5xl items-center gap-2 rounded-full pr-2 pl-4"
        >
          <NavLink to={role === 'business' ? '/business' : '/explore'} className="mr-2 shrink-0">
            <Logo />
          </NavLink>
          {role === 'business' && (
            <span className="hidden items-center gap-1.5 rounded-full bg-sunset/12 px-2.5 py-1 text-xs font-medium text-sunset-600 md:inline-flex dark:text-sunset">
              <Store className="size-3.5" /> {t('Partener', 'Business')}
            </span>
          )}

          <div className="mx-auto hidden items-center gap-1 sm:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end
                className={({ isActive }) =>
                  cn('relative flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors', isActive ? 'text-ink' : 'text-muted hover:text-ink')
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full bg-white/90 shadow-[0_2px_10px_rgba(20,35,63,0.1)] dark:bg-white/12"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <l.icon className="relative size-4" />
                    <span className="relative">{t.loc(l.label)}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-1 sm:ml-0" ref={ref}>
            <LangSwitch className="mr-1 hidden sm:inline-flex" />
            <ThemeToggle />
            <button onClick={() => setMenu((m) => !m)} className="cursor-pointer rounded-full" aria-label={t('Cont', 'Account')}>
              <Avatar name={who} size={38} />
            </button>
            <AnimatePresence>
              {menu && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="glass-strong absolute top-[68px] right-3 w-64 origin-top-right rounded-3xl p-2 sm:right-[max(12px,calc(50%-500px))]"
                >
                  <div className="px-3 pt-2 pb-3">
                    <div className="text-sm font-semibold">{who}</div>
                    <div className="text-xs text-muted">{role === 'business' ? t('Cont centru de închirieri', 'Rental shop account') : profile.email}</div>
                  </div>
                  <div className="flex items-center justify-between px-3 pb-2 sm:hidden">
                    <span className="text-sm text-muted">{t('Limba', 'Language')}</span>
                    <LangSwitch />
                  </div>
                  <MenuItem icon={ArrowLeftRight} onClick={switchRole}>
                    {role === 'business' ? t('Treci la contul de schior', 'Switch to skier view') : t('Treci la contul de centru', 'Switch to rental shop view')}
                  </MenuItem>
                  {theme !== 'system' && (
                    <MenuItem icon={MonitorSmartphone} onClick={() => setTheme('system')}>
                      {t('Temă după sistem', 'Match system theme')}
                    </MenuItem>
                  )}
                  <MenuItem
                    icon={RotateCcw}
                    onClick={() => {
                      resetDemoData()
                      setMenu(false)
                      toast({ title: t('Datele demo au fost resetate', 'Demo data reset'), tone: 'info' })
                    }}
                  >
                    {t('Resetează datele demo', 'Reset demo data')}
                  </MenuItem>
                  <MenuItem
                    icon={LogOut}
                    onClick={() => {
                      signOut()
                      navigate('/')
                    }}
                  >
                    {t('Deconectare', 'Sign out')}
                  </MenuItem>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.nav>
      </header>

      {/* Mobile tab bar */}
      <nav className="glass-strong fixed inset-x-3 bottom-3 z-40 flex h-16 items-center justify-around rounded-full px-2 sm:hidden">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end
            className={({ isActive }) => cn('flex flex-1 flex-col items-center gap-0.5 text-[11px] font-medium', isActive ? 'text-teal' : 'text-muted')}
          >
            <l.icon className="size-5" />
            {t.loc(l.label)}
          </NavLink>
        ))}
      </nav>
    </>
  )
}

function MenuItem({ icon: Icon, children, onClick }: { icon: typeof User; children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm transition hover:bg-black/5 dark:hover:bg-white/10">
      <Icon className="size-4 text-muted" />
      {children}
    </button>
  )
}
