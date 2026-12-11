import { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Bell, FlaskConical, Menu, UserRound, Flag, MailCheck, Sparkles, Sun, Moon } from 'lucide-react'

import { navigation } from './navigation'
import { useTheme } from '../../theme/ThemeProvider'
import { DATA_SOURCE_LABEL } from '../../services/api'

const notifications = [
  { icon: Flag, text: '12 nouveaux signalements sur « Sensibilisation aux deepfakes »', time: 'il y a 2 h' },
  { icon: MailCheck, text: 'Campagne « Vigilance cyber » terminée — rapport disponible', time: 'hier' },
  { icon: Sparkles, text: 'Nouveau scénario IA prêt à être validé', time: 'il y a 3 j' },
]

export default function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const { resolvedMode, setAppearance } = useTheme()

  const current = navigation.find((item) =>
    item.path === '/' ? pathname === '/' : pathname.startsWith(item.path),
  )

  // Ferme le panneau de notifications au clic extérieur
  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (!panelRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  return (
    <header className="h-20 bg-canvas/90 backdrop-blur border-b border-stone-200
      flex items-center justify-between gap-4 px-4 sm:px-8 sticky top-0 z-20">

      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 -ml-2 rounded-lg text-stone-600 hover:bg-stone-100"
          aria-label="Ouvrir le menu"
        >
          <Menu size={22} />
        </button>

        <div className="min-w-0">
          <p className="text-xs text-stone-400">Console de sensibilisation</p>
          <h2 className="text-sm font-semibold text-stone-700 truncate">
            {current?.name ?? 'Page introuvable'}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {DATA_SOURCE_LABEL && (
          <div className="hidden md:flex items-center gap-2 text-stone-500 text-xs">
            <FlaskConical size={14} strokeWidth={1.75} />
            {DATA_SOURCE_LABEL}
          </div>
        )}

        <button
          onClick={() => setAppearance({ mode: resolvedMode === 'dark' ? 'light' : 'dark' })}
          className="p-2.5 rounded-lg text-stone-500 hover:text-stone-900"
          aria-label={resolvedMode === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
          title={resolvedMode === 'dark' ? 'Mode clair' : 'Mode sombre'}
        >
          {resolvedMode === 'dark' ? <Sun size={19} strokeWidth={1.75} /> : <Moon size={19} strokeWidth={1.75} />}
        </button>

        <div className="relative" ref={panelRef}>
          <button
            onClick={() => setOpen(!open)}
            className="relative p-2.5 rounded-lg text-stone-500 hover:text-stone-900"
            aria-label="Notifications"
            aria-expanded={open}
          >
            <Bell size={19} strokeWidth={1.75} />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-brand-500" />
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-80 bg-surface rounded-xl shadow-lg
              border border-stone-200 overflow-hidden animate-pop-in">
              <p className="px-4 py-3 text-sm font-semibold border-b border-stone-100">
                Notifications
              </p>
              {notifications.map(({ icon: Icon, text, time }) => (
                <div key={text} className="flex gap-3 px-4 py-3 hover:bg-stone-50">
                  <div className="w-8 h-8 rounded-full border border-stone-200 text-stone-500 flex items-center justify-center shrink-0">
                    <Icon size={15} strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-sm text-stone-700">{text}</p>
                    <p className="text-xs text-stone-400 mt-0.5">{time}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 border-l border-stone-200 pl-3 sm:pl-5">
          <div className="w-9 h-9 rounded-full bg-stone-200 text-stone-600 flex items-center justify-center">
            <UserRound size={18} strokeWidth={1.75} />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium">Administrateur</p>
            <p className="text-xs text-stone-500">Responsable sécurité</p>
          </div>
        </div>
      </div>
    </header>
  )
}
