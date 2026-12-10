export default function ProgressBar({
  value,
  color = 'bg-stone-800',
  size = 'md',
}: {
  /** Pourcentage entre 0 et 100 */
  value: number
  color?: string
  size?: 'sm' | 'md'
}) {
  const width = Math.max(0, Math.min(100, value))
  return (
    <div
      className={`bg-stone-200/70 rounded-full overflow-hidden ${size === 'sm' ? 'h-1' : 'h-1.5'}`}
      role="progressbar"
      aria-valuenow={Math.round(width)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-700 ${color}`}
        style={{ width: `${width}%` }}
      />
    </div>
  )
}
