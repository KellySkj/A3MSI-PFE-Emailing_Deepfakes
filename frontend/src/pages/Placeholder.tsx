import { Construction } from 'lucide-react'

export default function Placeholder({
  title,
}: {
  title: string
}) {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">
        {title}
      </h1>

      <div className="bg-white border border-slate-200
        rounded-2xl p-16 text-center">

        <div className="flex justify-center mb-5">
          <Construction size={48} className="text-blue-500" />
        </div>

        <h2 className="text-xl font-semibold">
          Module en cours de développement
        </h2>

        <p className="text-slate-500 mt-3">
          Cette fonctionnalité sera disponible
          lors des prochaines étapes.
        </p>

      </div>
    </div>
  )
}