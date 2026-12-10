import type { ReactNode } from 'react'
import { Check, Monitor, Moon, Sun } from 'lucide-react'

import Badge from '../ui/Badge'
import { useTheme } from '../../theme/ThemeProvider'
import { accents, type FontStyle, type ThemeMode } from '../../lib/appearance'

const modes: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
  { id: 'light', label: 'Clair', icon: Sun },
  { id: 'dark', label: 'Sombre', icon: Moon },
  { id: 'system', label: 'Système', icon: Monitor },
]

const fonts: { id: FontStyle; label: string; description: string; family: string }[] = [
  { id: 'elegant', label: 'Élégant', description: 'Titres à empattements', family: '"Playfair Display Variable", Georgia, serif' },
  { id: 'modern', label: 'Moderne', description: 'Tout en Inter, plus épuré', family: '"Inter Variable", sans-serif' },
]

function Section({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <div className="py-6 border-b border-stone-100 last:border-0 first:pt-0">
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs text-stone-500 mt-1 mb-4">{hint}</p>
      {children}
    </div>
  )
}

function optionClass(active: boolean) {
  return `relative rounded-lg border text-left transition-colors
    ${active ? 'border-stone-900' : 'border-stone-200 hover:border-stone-400'}`
}

/** Miniature de l'interface dans le mode donné (couleurs fixes, indépendantes du thème courant). */
function ModePreview({ dark }: { dark: boolean }) {
  const c = dark
    ? { bg: '#161413', side: '#0f0d0c', card: '#1f1c1a', line: '#3a3532' }
    : { bg: '#f7f5f2', side: '#1c1917', card: '#ffffff', line: '#e7e5e4' }
  return (
    <div className="flex h-16 rounded-md overflow-hidden" style={{ background: c.bg }} aria-hidden="true">
      <div className="w-5" style={{ background: c.side }} />
      <div className="flex-1 p-2 space-y-1.5">
        <div className="h-1.5 w-10 rounded-full" style={{ background: c.line }} />
        <div className="h-7 rounded border" style={{ background: c.card, borderColor: c.line }}>
          <div className="m-1.5 h-1.5 w-6 rounded-full bg-brand-500" />
        </div>
      </div>
    </div>
  )
}

export default function AppearancePanel() {
  const { appearance, setAppearance } = useTheme()

  return (
    <div>
      <Section title="Mode d’affichage" hint="« Système » suit automatiquement le réglage de votre ordinateur.">
        <div className="grid grid-cols-3 gap-3 max-w-xl">
          {modes.map(({ id, label, icon: Icon }) => {
            const active = appearance.mode === id
            return (
              <button key={id} onClick={() => setAppearance({ mode: id })} aria-pressed={active}
                className={`${optionClass(active)} p-2`}>
                {id === 'system' ? (
                  <div className="flex h-16 rounded-md overflow-hidden">
                    <div className="flex-1 overflow-hidden"><ModePreview dark={false} /></div>
                    <div className="flex-1 overflow-hidden"><ModePreview dark /></div>
                  </div>
                ) : (
                  <ModePreview dark={id === 'dark'} />
                )}
                <span className="flex items-center gap-2 text-sm mt-2 px-1">
                  <Icon size={15} strokeWidth={1.75} className="text-stone-500" /> {label}
                </span>
              </button>
            )
          })}
        </div>
      </Section>

      <Section title="Couleur d’accent" hint="Utilisée pour les boutons principaux et les éléments à surveiller.">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl">
          {accents.map(({ id, label, swatch }) => {
            const active = appearance.accent === id
            return (
              <button key={id} onClick={() => setAppearance({ accent: id })} aria-pressed={active}
                className={`${optionClass(active)} flex items-center gap-3 px-3 py-2.5`}>
                <span className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: swatch }}>
                  {active && <Check size={14} className="text-white" />}
                </span>
                <span className="text-sm">{label}</span>
              </button>
            )
          })}
        </div>
      </Section>

      <Section title="Style typographique" hint="Police utilisée pour les titres et les chiffres clés.">
        <div className="grid grid-cols-2 gap-3 max-w-xl">
          {fonts.map(({ id, label, description, family }) => {
            const active = appearance.font === id
            return (
              <button key={id} onClick={() => setAppearance({ font: id })} aria-pressed={active}
                className={`${optionClass(active)} p-4`}>
                <span className="block text-3xl text-stone-900" style={{ fontFamily: family, fontVariantNumeric: 'lining-nums' }}>Aa 42 %</span>
                <span className="block text-sm font-medium mt-3">{label}</span>
                <span className="block text-xs text-stone-500">{description}</span>
              </button>
            )
          })}
        </div>
      </Section>

      <Section title="Aperçu" hint="Rendu des principaux éléments avec vos choix.">
        <div className="flex items-center gap-4 flex-wrap p-5 rounded-lg bg-canvas border border-stone-200">
          <span className="font-display text-3xl">10,9 %</span>
          <span className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium bg-brand-600 text-white">
            Bouton principal
          </span>
          <span className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium border border-stone-300 text-stone-700">
            Secondaire
          </span>
          <Badge tone="accent">Risque élevé</Badge>
          <Badge tone="info">En cours</Badge>
        </div>
      </Section>
    </div>
  )
}
