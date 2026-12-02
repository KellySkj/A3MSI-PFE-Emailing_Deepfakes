import { ShieldCheck, UserRound } from 'lucide-react'

export default function Header() {
  return (
    <header className="h-20 bg-white border-b
      border-slate-200 flex items-center
      justify-between px-8 sticky top-0 z-10">

      <div>
        <p className="text-xs text-slate-400">
          Espace entreprise
        </p>

        <h2 className="text-sm font-semibold text-slate-700">
          Console de sensibilisation cyber
        </h2>
      </div>

      <div className="flex items-center gap-5">
        <div className="hidden md:flex items-center gap-2
          bg-blue-50 text-blue-700 px-3 py-2
          rounded-lg text-xs font-medium">
          <ShieldCheck size={15} />
          Environnement de démonstration
        </div>

        <div className="flex items-center gap-3
          border-l border-slate-200 pl-5">

          <div className="w-10 h-10 rounded-full
            bg-blue-100 text-blue-700
            flex items-center justify-center">
            <UserRound size={20} />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold">
              Administrateur
            </p>
            <p className="text-xs text-slate-500">
              Responsable sécurité
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}