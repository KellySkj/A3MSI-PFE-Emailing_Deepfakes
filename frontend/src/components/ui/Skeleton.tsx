export default function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-stone-200/70 rounded-lg ${className}`} />
}

/** Squelette générique affiché pendant le chargement d'une page. */
export function PageSkeleton() {
  return (
    <div className="space-y-7" aria-busy="true" aria-label="Chargement">
      <div className="space-y-3">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
      <Skeleton className="h-80" />
    </div>
  )
}
