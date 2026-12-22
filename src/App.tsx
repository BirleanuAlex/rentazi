import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Background } from '@/components/layout/Background'
import { NavBar } from '@/components/layout/NavBar'
import { Toaster } from '@/components/ui/Toaster'
import { useDocumentSync } from '@/i18n'
import { useSession } from '@/store/session'
import type { Role } from '@/types'
import { Welcome } from '@/pages/Welcome'
import { Explore } from '@/pages/Explore'
import { ShopDetail } from '@/pages/ShopDetail'
import { Profile } from '@/pages/Profile'
import { MyReservations } from '@/pages/MyReservations'
import { BusinessRequests } from '@/pages/BusinessRequests'
import { BusinessInventory } from '@/pages/BusinessInventory'

function DocumentSync() {
  useDocumentSync()
  return null
}

/** Signed-in layout: floating nav + animated page transitions. */
function Shell({ role }: { role: Role }) {
  const current = useSession((s) => s.role)
  const location = useLocation()
  if (current !== role) return <Navigate to={current === 'business' ? '/business' : current === 'skier' ? '/explore' : '/'} replace />
  return (
    <>
      <NavBar />
      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
          className="mx-auto w-full max-w-6xl px-4 pt-24 pb-28 sm:px-6 sm:pt-28 sm:pb-16"
        >
          <Outlet />
        </motion.main>
      </AnimatePresence>
    </>
  )
}

export function App() {
  return (
    <HashRouter>
      <DocumentSync />
      <Background />
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route element={<Shell role="skier" />}>
          <Route path="/explore" element={<Explore />} />
          <Route path="/shops/:id" element={<ShopDetail />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/reservations" element={<MyReservations />} />
        </Route>
        <Route element={<Shell role="business" />}>
          <Route path="/business" element={<BusinessRequests />} />
          <Route path="/business/inventory" element={<BusinessInventory />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </HashRouter>
  )
}
