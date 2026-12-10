import { Link } from 'react-router-dom'
import { Compass, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 rounded-xl border border-stone-200 text-stone-500 flex items-center justify-center">
        <Compass size={32} />
      </div>
      <p className="text-[11px] tracking-[0.18em] uppercase text-stone-400 mt-6">Erreur 404</p>
      <h1 className="font-display text-4xl font-medium mt-2">Page introuvable</h1>
      <p className="text-stone-500 mt-2">La page que vous cherchez n’existe pas ou a été déplacée.</p>
      <Link to="/" className="mt-6 inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white
        px-4 py-2.5 rounded-lg text-sm font-medium">
        <ArrowLeft size={16} /> Retour à la vue d’ensemble
      </Link>
    </div>
  )
}
