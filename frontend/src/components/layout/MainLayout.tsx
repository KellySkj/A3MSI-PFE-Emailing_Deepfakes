import { Suspense, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import Sidebar from './Sidebar'
import Header from './Header'
import { PageSkeleton } from '../ui/Skeleton'
import { DATA_SOURCE_LABEL } from '../../services/api'

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header onMenuClick={() => setMobileOpen(true)} />

        {/* key = pathname pour rejouer l'animation d'entrée à chaque page */}
        <main key={pathname} className="flex-1 p-4 sm:p-6 lg:p-8 animate-fade-in">
          <div className="max-w-[1400px] mx-auto">
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </div>
        </main>

        <footer className="px-8 py-4 text-xs text-stone-400 border-t border-stone-200/70">
          CyberAware — Prototype PFE A3MSI{DATA_SOURCE_LABEL && ` · ${DATA_SOURCE_LABEL}`}
        </footer>
      </div>
    </div>
  )
}
