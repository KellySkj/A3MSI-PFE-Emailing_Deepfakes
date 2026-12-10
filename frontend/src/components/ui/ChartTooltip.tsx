interface TooltipEntry {
  name?: string | number
  value?: number | string
  color?: string
}

/** Tooltip Recharts au style de l'application. */
export default function ChartTooltip({
  active,
  payload,
  label,
  unit = ' %',
}: {
  active?: boolean
  payload?: readonly TooltipEntry[]
  label?: string | number
  unit?: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-surface border border-stone-200 rounded-lg shadow-md px-3.5 py-2.5 text-xs">
      <p className="font-semibold text-stone-700 mb-1.5">{label}</p>
      {payload.map((entry) => (
        <div key={String(entry.name)} className="flex items-center gap-2 py-0.5">
          <span className="w-2.5 h-2.5 rounded-sm" style={{ background: entry.color }} />
          <span className="text-stone-500">{entry.name}</span>
          <span className="ml-auto pl-4 font-semibold text-stone-800">
            {typeof entry.value === 'number'
              ? entry.value.toLocaleString('fr-FR', { maximumFractionDigits: 1 })
              : entry.value}
            {unit}
          </span>
        </div>
      ))}
    </div>
  )
}
