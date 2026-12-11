import { useCallback, useState } from 'react'
import { AlertTriangle, Loader2, RotateCcw, Save, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

import Badge from '../ui/Badge'
import Button from '../ui/Button'
import EmptyState from '../ui/EmptyState'
import LoadError from '../ui/LoadError'
import { useToast } from '../ui/Toast'
import { useAsync } from '../../hooks/useAsync'
import { isMocked } from '../../services/api'
import { backendError, getServices } from '../../services/campaignService'
import {
  getServiceContext,
  updateServiceContext,
  type ServiceContext,
  type ServiceContextFields,
} from '../../services/serviceService'

const inputClass = `w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm bg-surface
  outline-none focus:border-stone-400`

const fields: { key: keyof ServiceContextFields; label: string; hint: string; rows: number; placeholder: string }[] = [
  { key: 'description', label: 'Description', hint: 'Rôle du service dans l’organisation.', rows: 3,
    placeholder: 'Ex. : Service chargé de la tenue des comptes, des factures fournisseurs et des clôtures mensuelles.' },
  { key: 'software', label: 'Logiciels', hint: 'Outils utilisés au quotidien, séparés par des virgules.', rows: 2,
    placeholder: 'Ex. : Sage, Excel, Outlook, Teams' },
  { key: 'projects', label: 'Projets en cours', hint: 'Sujets d’actualité qui rendent un prétexte crédible.', rows: 2,
    placeholder: 'Ex. : Dématérialisation des factures, audit annuel' },
  { key: 'context', label: 'Contexte complémentaire', hint: 'Interlocuteurs habituels, échanges fréquents, échéances…', rows: 4,
    placeholder: 'Ex. : Échanges réguliers avec les fournisseurs et le cabinet d’expertise comptable.' },
]

/**
 * Onglet « Contexte des services » de la Configuration.
 * Gemini s'appuie sur ce texte pour rédiger un scénario crédible pour le service.
 */
export default function ServiceContextPanel({ initialService }: { initialService?: string }) {
  if (isMocked('campaigns')) {
    return (
      <EmptyState icon={Sparkles} title="Disponible avec le backend"
        description="Ajoutez « campaigns » à VITE_LIVE_DOMAINS (frontend/.env.local) pour modifier le contexte des services." />
    )
  }
  return <ServiceContextEditor initialService={initialService} />
}

function ServiceContextEditor({ initialService }: { initialService?: string }) {
  const { data: services, error, reload } = useAsync(getServices)
  const [chosen, setChosen] = useState(initialService ?? '')

  if (error) return <LoadError onRetry={reload} />
  if (!services) return <Loader2 size={20} className="animate-spin text-stone-400 mx-auto my-10" />

  const selected = services.some((s) => s.name === chosen) ? chosen : services[0]?.name
  if (!selected) return <EmptyState icon={Sparkles} title="Aucun service" description="Importez d’abord l’annuaire." />

  return (
    <div className="space-y-6">
      <p className="text-sm text-stone-600 pl-3 border-l-2 border-stone-200">
        Gemini s’appuie sur ces informations pour rédiger un scénario crédible pour le service.
        Plus elles sont précises, plus la simulation est réaliste.
      </p>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Choisir un service">
        {services.map((s) => (
          <button
            key={s.name}
            onClick={() => setChosen(s.name)}
            aria-pressed={selected === s.name}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors
              ${selected === s.name ? 'border-stone-900 text-stone-900' : 'border-stone-200 text-stone-600 hover:bg-stone-50'}`}
          >
            {s.name}
            {!s.hasContext && <Badge tone="soft">à compléter</Badge>}
          </button>
        ))}
      </div>

      {/* key : un formulaire neuf à chaque changement de service */}
      <ServiceForm key={selected} name={selected} onSaved={reload} />
    </div>
  )
}

function ServiceForm({ name, onSaved }: { name: string; onSaved: () => void }) {
  const load = useCallback(() => getServiceContext(name), [name])
  const { data, error, reload } = useAsync(load)

  if (error) return <LoadError onRetry={reload} />
  if (!data) return <Loader2 size={20} className="animate-spin text-stone-400 mx-auto my-10" />
  return <ServiceFormFields initial={data} onSaved={onSaved} />
}

function ServiceFormFields({ initial, onSaved }: { initial: ServiceContext; onSaved: () => void }) {
  const [saved, setSaved] = useState(initial)
  const [values, setValues] = useState<ServiceContextFields>(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const notify = useToast()

  const changes = Object.fromEntries(
    fields.filter(({ key }) => values[key].trim() !== saved[key].trim()).map(({ key }) => [key, values[key]]),
  ) as Partial<ServiceContextFields>
  const dirty = Object.keys(changes).length > 0
  const empty = fields.every(({ key }) => !values[key].trim())

  async function save() {
    setSaving(true)
    setError(null)
    try {
      const updated = await updateServiceContext(saved.name, changes)
      setSaved(updated)
      setValues(updated)
      notify(`Contexte du service ${updated.name} enregistré`)
      onSaved()
    } catch (e) {
      setError(backendError(e, 'Impossible d’enregistrer le contexte.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-stone-500 pb-4 border-b border-stone-100">
        <span><strong className="text-stone-800">{saved.employees}</strong> collaborateur(s) actif(s)</span>
        {saved.positions.length > 0 && <span>Postes : {saved.positions.join(', ')}</span>}
      </div>

      {fields.map(({ key, label, hint, rows, placeholder }) => (
        <label key={key} className="grid sm:grid-cols-3 gap-2 sm:gap-6 py-5 border-b border-stone-100">
          <div>
            <span className="text-sm font-medium">{label}</span>
            <p className="text-xs text-stone-500 mt-1">{hint}</p>
          </div>
          <textarea
            rows={rows}
            value={values[key]}
            placeholder={placeholder}
            onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
            className={`${inputClass} sm:col-span-2 resize-y`}
          />
        </label>
      ))}

      <p className="flex gap-2 text-xs text-stone-500 mt-4">
        <AlertTriangle size={14} className="shrink-0 mt-0.5" />
        Ce texte est envoyé à Gemini : n’y mettez ni nom de personne, ni donnée personnelle ou confidentielle.
      </p>

      {error && <p className="text-sm text-brand-700 mt-3">{error}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
        <Link to="/ai" className="text-sm text-stone-500 hover:text-stone-900 underline-offset-4 hover:underline">
          Générer une campagne pour ce service
        </Link>
        <div className="flex gap-2">
          <Button variant="ghost" disabled={!dirty || saving} onClick={() => setValues(saved)}>
            <RotateCcw size={16} /> Annuler
          </Button>
          <Button disabled={!dirty || saving || empty} onClick={save}>
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Enregistrer
          </Button>
        </div>
      </div>
    </div>
  )
}
