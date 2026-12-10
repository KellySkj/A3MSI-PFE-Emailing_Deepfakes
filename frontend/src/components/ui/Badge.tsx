import type { ReactNode } from 'react'

/**
 * Tons sémantiques : l'apparence reste sobre (texte neutre + pastille).
 * accent  = à surveiller (rouge)       soft    = intermédiaire (rouge pâle)
 * info    = en cours (pétrole)         neutral = état normal / étiquette
 */
export type BadgeTone = 'accent' | 'soft' | 'info' | 'neutral'

const dots: Record<BadgeTone, string> = {
  accent: 'bg-brand-600',
  soft: 'bg-brand-300',
  info: 'bg-petrol',
  neutral: 'bg-stone-300',
}

export default function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: BadgeTone
  children: ReactNode
}) {
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-stone-200
        bg-surface text-xs font-medium text-stone-700 whitespace-nowrap"
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dots[tone]}`} aria-hidden="true" />
      {children}
    </span>
  )
}
