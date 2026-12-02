import {
  ShieldCheck,
  LayoutDashboard,
  Mail,
  ChartNoAxesCombined,
  Users,
  GraduationCap,
  FileText,
  Settings,
  Sparkles,
  ChevronLeft,
} from 'lucide-react'

import { NavLink } from 'react-router-dom'

const navigation = [
  { name: 'Vue d’ensemble', path: '/', icon: LayoutDashboard },
  { name: 'Campagnes', path: '/campaigns', icon: Mail },
  { name: 'Analyses & KPI', path: '/analytics', icon: ChartNoAxesCombined },
  { name: 'Collaborateurs', path: '/users', icon: Users },
  { name: 'Sensibilisation', path: '/training', icon: GraduationCap },
  { name: 'Rapports', path: '/reports', icon: FileText },
  { name: 'Assistant IA', path: '/ai', icon: Sparkles },
  { name: 'Configuration', path: '/settings', icon: Settings },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export default function Sidebar({
  collapsed,
  onToggle,
}: SidebarProps) {
  return (
    <aside
      className={`sticky top-0 h-screen shrink-0
        bg-[#101c32] text-white flex flex-col
        transition-all duration-300
        ${collapsed ? 'w-20' : 'w-64'}`}
    >
      <div className="flex items-center gap-3 p-5">
        <div className="bg-blue-600 rounded-xl p-2.5">
          <ShieldCheck size={26} />
        </div>

        {!collapsed && (
          <div>
            <h1 className="font-bold text-lg">
              CyberAware
            </h1>
            <p className="text-xs text-slate-400">
              Enterprise Security
            </p>
          </div>
        )}
      </div>

      <div className="px-4 mt-8">
        {!collapsed && (
          <p className="text-[10px] font-semibold
            tracking-widest text-slate-500 mb-4 px-3">
            ESPACE ORGANISATION
          </p>
        )}

        <nav className="space-y-2">
          {navigation.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              title={name}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-3
                rounded-lg text-sm transition-colors
                ${collapsed ? 'justify-center' : ''}
                ${isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon size={20} className="shrink-0" />
              {!collapsed && <span>{name}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-4 border-t border-slate-800">
        {!collapsed && (
          <div className="mb-5 px-2">
            <p className="text-sm font-semibold">
              Entreprise Démo
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Espace administrateur
            </p>
          </div>
        )}

        <button
          onClick={onToggle}
          aria-label="Réduire ou agrandir le menu"
          className="flex items-center justify-center
            gap-2 w-full p-2 rounded-lg
            hover:bg-slate-800 text-slate-400"
        >
          <ChevronLeft
            size={18}
            className={collapsed ? 'rotate-180' : ''}
          />
          {!collapsed && <span className="text-sm">Réduire</span>}
        </button>
      </div>
    </aside>
  )
}