import { ShieldCheck, ChevronLeft, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'

import { navigation, sections } from './navigation'
import { useAsync } from '../../hooks/useAsync'
import { isMocked } from '../../services/api'
import { getEmployees } from '../../services/employeeService'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
  mobileOpen: boolean
  onMobileClose: () => void
}

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  // Taille de l'annuaire (collaborateurs actifs et services), réelle ou fictive selon VITE_LIVE_DOMAINS
  const { data: employees } = useAsync(getEmployees)
  const directory = employees && {
    employees: employees.filter((e) => e.actif).length,
    services: new Set(employees.map((e) => e.service)).size,
  }
  // Sur mobile, le menu est toujours affiché en version complète
  const compact = collapsed && !mobileOpen

  return (
    <>
      {/* Voile derrière le tiroir mobile */}
      <div
        onClick={onMobileClose}
        className={`fixed inset-0 z-30 bg-black/40 lg:hidden transition-opacity
          ${mobileOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        aria-hidden="true"
      />

      <aside
        data-scope="sidebar"
        className={`fixed lg:sticky top-0 z-40 h-screen shrink-0
          bg-[#1c1917] text-stone-300 flex flex-col
          transition-all duration-300
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          ${compact ? 'lg:w-20' : 'w-64'}`}
      >
        <div className={`flex items-center gap-3 h-20 ${compact ? 'justify-center' : 'px-6'}`}>
          <ShieldCheck size={22} strokeWidth={1.75} className="text-brand-400 shrink-0" />

          {!compact && (
            <div className="flex-1 min-w-0">
              <h1 className="font-display text-xl text-white leading-none">CyberAware</h1>
              <p className="text-[10px] tracking-[0.2em] uppercase text-stone-500 mt-1.5">Security awareness</p>
            </div>
          )}

          <button
            onClick={onMobileClose}
            className="lg:hidden p-1.5 rounded-md text-stone-500 hover:text-white"
            aria-label="Fermer le menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="px-3 mt-4 flex-1 overflow-y-auto space-y-7">
          {sections.map((section) => (
            <div key={section}>
              {compact ? (
                <div className="mx-4 mb-3 border-t border-white/10" />
              ) : (
                <p className="text-[10px] font-medium tracking-[0.2em] text-stone-500 mb-2 px-3 uppercase">
                  {section}
                </p>
              )}

              <div className="space-y-0.5">
                {navigation
                  .filter((item) => item.section === section)
                  .map(({ name, path, icon: Icon }) => (
                    <NavLink
                      key={path}
                      to={path}
                      end={path === '/'}
                      title={compact ? name : undefined}
                      onClick={onMobileClose}
                      className={({ isActive }) =>
                        `relative flex items-center gap-3 px-3 py-2.5 rounded-md text-[13.5px] transition-colors
                        ${compact ? 'justify-center' : ''}
                        ${isActive
                          ? 'bg-white/[0.06] text-white before:absolute before:left-0 before:top-2 before:bottom-2 before:w-0.5 before:rounded-full before:bg-brand-500'
                          : 'text-stone-400 hover:text-stone-100'}`
                      }
                    >
                      <Icon size={18} strokeWidth={1.75} className="shrink-0" />
                      {!compact && <span>{name}</span>}
                    </NavLink>
                  ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          {!compact && (
            <div className="px-3 py-3">
              <p className="text-sm text-stone-100">{isMocked('employees') ? 'Entreprise Démo' : 'Annuaire importé'}</p>
              {directory && (
                <p className="text-xs text-stone-500 mt-0.5">
                  {directory.employees} collaborateur{directory.employees > 1 ? 's' : ''} · {directory.services} service{directory.services > 1 ? 's' : ''}
                </p>
              )}
            </div>
          )}

          <button
            onClick={onToggle}
            aria-label={collapsed ? 'Agrandir le menu' : 'Réduire le menu'}
            className="hidden lg:flex items-center justify-center gap-2 w-full p-2
              rounded-md text-stone-500 hover:text-stone-200"
          >
            <ChevronLeft size={16} className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
            {!compact && <span className="text-xs">Réduire le menu</span>}
          </button>
        </div>
      </aside>
    </>
  )
}
