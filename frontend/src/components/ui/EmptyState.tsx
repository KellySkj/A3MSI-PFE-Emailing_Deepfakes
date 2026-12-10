import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="py-14 px-6 text-center">
      <div className="mx-auto w-12 h-12 rounded-xl bg-stone-100 text-stone-400
        flex items-center justify-center">
        <Icon size={24} />
      </div>
      <h3 className="mt-4 font-semibold">{title}</h3>
      {description && <p className="text-sm text-stone-500 mt-1">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
