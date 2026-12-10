import type { LucideIcon } from 'lucide-react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

interface KpiCardProps {
  title: string
  value: string
  description: string
  icon: LucideIcon
  trend?: string
  direction?: 'up' | 'down'
  /** true si l'évolution est une bonne nouvelle */
  positive?: boolean
}

export default function KpiCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  direction = 'up',
  positive = true,
}: KpiCardProps) {
  const TrendIcon = direction === 'up' ? ArrowUpRight : ArrowDownRight

  return (
    <div className="bg-surface rounded-xl border border-stone-200 p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] text-stone-500">{title}</p>
        <Icon size={17} strokeWidth={1.75} className="text-stone-400 shrink-0" />
      </div>

      <p className="font-display text-[34px] leading-none font-medium mt-4 text-stone-900">
        {value}
      </p>

      <div className="flex items-center gap-2 mt-3 flex-wrap text-xs">
        {trend && (
          <span
            className={`flex items-center gap-0.5 font-medium
              ${positive ? 'text-stone-700' : 'text-brand-600'}`}
          >
            <TrendIcon size={14} />
            {trend}
          </span>
        )}
        <span className="text-stone-400">{description}</span>
      </div>
    </div>
  )
}
