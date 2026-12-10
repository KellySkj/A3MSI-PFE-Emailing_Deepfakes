import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  eyebrow?: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
  size?: 'md' | 'lg' | 'xl'
}

const sizes = { md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }

export default function Modal({
  open,
  onClose,
  title,
  eyebrow,
  subtitle,
  children,
  footer,
  size = 'lg',
}: ModalProps) {
  // Fermeture avec Échap + blocage du scroll de la page
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40
        flex items-center justify-center p-4 animate-fade-in"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`bg-surface rounded-xl w-full ${sizes[size]} shadow-xl
          max-h-[90vh] flex flex-col animate-pop-in`}
      >
        <header className="flex justify-between items-start gap-4 p-6 border-b border-stone-100">
          <div>
            {eyebrow && (
              <p className="text-[11px] font-medium tracking-[0.18em] text-stone-400 uppercase">
                {eyebrow}
              </p>
            )}
            <h2 className="font-display text-2xl font-medium mt-1">{title}</h2>
            {subtitle && <p className="text-sm text-stone-500 mt-1">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="p-2 rounded-lg text-stone-500 hover:bg-stone-100"
          >
            <X size={20} />
          </button>
        </header>

        <div className="p-6 overflow-y-auto">{children}</div>

        {footer && (
          <footer className="p-5 border-t border-stone-100 flex justify-end gap-3">
            {footer}
          </footer>
        )}
      </section>
    </div>
  )
}
