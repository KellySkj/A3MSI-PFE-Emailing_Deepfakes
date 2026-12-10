import type { ReactNode } from 'react'

interface PageHeaderProps {
  eyebrow: string
  title: string
  description?: string
  actions?: ReactNode
}

export default function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex items-end justify-between gap-4 flex-wrap pb-6 border-b border-stone-200">
      <div>
        <p className="text-[11px] font-medium tracking-[0.18em] text-stone-400 uppercase">{eyebrow}</p>
        <h1 className="font-display text-4xl font-medium mt-2 text-stone-900">{title}</h1>
        {description && <p className="text-sm text-stone-500 mt-2 max-w-2xl">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-3 flex-wrap">{actions}</div>}
    </div>
  )
}
