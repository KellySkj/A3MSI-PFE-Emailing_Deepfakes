import type { ReactNode } from 'react'

interface CardProps {
  title?: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
  /** Supprime le padding interne (utile pour les tableaux pleine largeur). */
  flush?: boolean
}

export default function Card({
  title,
  description,
  actions,
  children,
  className = '',
  flush = false,
}: CardProps) {
  const hasHeader = title || actions

  return (
    <section
      className={`bg-surface border border-stone-200 rounded-xl
        ${flush ? 'overflow-hidden' : 'p-6'} ${className}`}
    >
      {hasHeader && (
        <div
          className={`flex items-start justify-between gap-4 flex-wrap
            ${flush ? 'p-6 border-b border-stone-100' : 'mb-5'}`}
        >
          <div>
            {title && <h2 className="font-display text-xl font-medium">{title}</h2>}
            {description && (
              <p className="text-sm text-stone-500 mt-1">{description}</p>
            )}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}
