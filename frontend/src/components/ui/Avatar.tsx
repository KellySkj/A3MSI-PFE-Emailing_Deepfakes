export default function Avatar({
  prenom,
  nom,
  size = 'md',
}: {
  prenom: string
  nom: string
  size?: 'md' | 'lg'
}) {
  const initials = `${prenom[0] ?? ''}${nom[0] ?? ''}`.toUpperCase()
  return (
    <div
      className={`rounded-full flex items-center justify-center font-medium shrink-0
        bg-stone-100 text-stone-600 border border-stone-200
        ${size === 'lg' ? 'w-14 h-14 text-base' : 'w-9 h-9 text-[11px]'}`}
      aria-hidden="true"
    >
      {initials}
    </div>
  )
}
