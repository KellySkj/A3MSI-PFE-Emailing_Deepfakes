import type { LucideIcon } from 'lucide-react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

interface KpiCardProps {
  title: string
  value: string
  description: string
  icon: LucideIcon
  trend?: string
  direction?: 'up' | 'down'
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
  const TrendIcon =
    direction === 'up' ? ArrowUpRight : ArrowDownRight

  return (
    <div className="bg-white rounded-2xl
      border border-slate-200 p-5 shadow-sm">

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500 font-medium">
          {title}
        </p>

        <div className="bg-blue-50 text-blue-600
          rounded-xl p-2.5">
          <Icon size={20} />
        </div>
      </div>

      <p className="text-3xl font-bold mt-4
        tracking-tight text-slate-900">
        {value}
      </p>

      <div className="flex items-center gap-2 mt-3 flex-wrap">
        {trend && (
          <span className={`flex items-center gap-1
            text-xs font-semibold
            ${positive ? 'text-emerald-600' : 'text-amber-600'}`}>
            <TrendIcon size={15} />
            {trend}
          </span>
        )}

        <span className="text-xs text-slate-400">
          {description}
        </span>
      </div>
    </div>
  )
}