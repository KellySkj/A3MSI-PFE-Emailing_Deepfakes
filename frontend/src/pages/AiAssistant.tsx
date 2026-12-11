import { useMemo, useState } from 'react'
import {
  Sparkles,
  Loader2,
  RefreshCw,
  Send,
  Mail,
  Mic,
  Video,
  Eye,
  EyeOff,
  AlertTriangle,
  Users,
  Paperclip,
  Copy,
} from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import { useToast } from '../components/ui/Toast'
import { generateScenario } from '../services/scenarioService'
import { isMocked } from '../services/api'
import AiAssistantLive from './AiAssistantLive'
import { employeeData } from '../mocks/employeeData'
import type { Difficulty, GeneratedScenario, ScenarioRequest } from '../types/scenario'

const difficulties: Difficulty[] = ['Facile', 'Intermédiaire', 'Avancée', 'Très avancée']

const channels = [
  { value: 'Email', label: 'E-mail', icon: Mail, available: true },
  { value: 'Deepfake audio', label: 'Audio', icon: Mic, available: false },
  { value: 'Deepfake vidéo', label: 'Vidéo', icon: Video, available: false },
] as const

const objectives = [
  'Évaluer la capacité à identifier une demande professionnelle inhabituelle',
  'Tester la vérification de l’expéditeur',
  'Sensibiliser à la fraude au président',
  'Tester la réaction face à une demande d’identifiants',
]

/** Version réelle (backend) si les campagnes sont branchées, sinon démonstration. */
export default function AiAssistant() {
  return isMocked('campaigns') ? <AiAssistantDemo /> : <AiAssistantLive />
}

function AiAssistantDemo() {
  const services = useMemo(() => [...new Set(employeeData.map((e) => e.service))].sort(), [])
  const [form, setForm] = useState<ScenarioRequest>({
    service: 'Finance',
    difficulte: 'Très avancée',
    objectif: objectives[0],
    canal: 'Email',
  })
  const [scenario, setScenario] = useState<GeneratedScenario | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showHints, setShowHints] = useState(true)
  const notify = useToast()

  async function handleGenerate() {
    setLoading(true)
    setError(null)
    try {
      setScenario(await generateScenario(form))
    } catch {
      setError('Impossible de générer le scénario. Vérifiez que le backend est démarré.')
    } finally {
      setLoading(false)
    }
  }

  const previewName = employeeData.find((e) => e.service === form.service)?.prenom ?? 'Camille'

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Outils"
        title="Assistant IA"
        description="Générez un scénario de simulation réaliste adapté au contexte métier d’un service, grâce à Gemini."
      />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5 items-start">
        {/* Paramètres */}
        <Card className="xl:col-span-2 xl:sticky xl:top-28" title="Paramètres du scénario">
          <div className="space-y-5">
            <div>
              <p className="text-sm font-medium mb-2">Canal</p>
              <div className="grid grid-cols-3 gap-2">
                {channels.map(({ value, label, icon: Icon, available }) => (
                  <button
                    key={value}
                    disabled={!available}
                    onClick={() => setForm({ ...form, canal: value })}
                    aria-pressed={form.canal === value}
                    title={available ? undefined : 'Bientôt disponible'}
                    className={`relative p-3 rounded-lg border text-sm flex flex-col items-center gap-1.5 transition-colors
                      disabled:opacity-50 disabled:cursor-not-allowed
                      ${form.canal === value ? 'border-stone-900 text-stone-900' : 'border-stone-200 hover:bg-stone-50'}`}
                  >
                    <Icon size={20} />
                    {label}
                    {!available && <span className="absolute -top-2 right-1 text-[10px] bg-stone-800 text-stone-50 px-1.5 rounded">bientôt</span>}
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="text-sm font-medium">Service ciblé</span>
              <select
                value={form.service}
                onChange={(e) => setForm({ ...form, service: e.target.value })}
                className="mt-2 w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm bg-surface"
              >
                {services.map((s) => (
                  <option key={s} value={s}>
                    {s} ({employeeData.filter((e) => e.service === s).length} collaborateurs)
                  </option>
                ))}
              </select>
            </label>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Difficulté</span>
                <Badge tone="neutral">{form.difficulte}</Badge>
              </div>
              <input
                type="range"
                min={0}
                max={difficulties.length - 1}
                value={difficulties.indexOf(form.difficulte)}
                onChange={(e) => setForm({ ...form, difficulte: difficulties[+e.target.value] })}
                className="w-full accent-stone-900"
                aria-label="Difficulté"
              />
              <div className="flex justify-between text-[11px] text-stone-400 mt-1">
                <span>Facile</span><span>Très avancée</span>
              </div>
            </div>

            <label className="block">
              <span className="text-sm font-medium">Objectif pédagogique</span>
              <select
                value={form.objectif}
                onChange={(e) => setForm({ ...form, objectif: e.target.value })}
                className="mt-2 w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm bg-surface"
              >
                {objectives.map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>

            <Button className="w-full py-3" onClick={handleGenerate} disabled={loading}>
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              {loading ? 'Génération en cours…' : scenario ? 'Générer un autre scénario' : 'Générer le scénario'}
            </Button>

            <p className="text-xs text-stone-400 flex gap-2">
              <AlertTriangle size={14} className="shrink-0 mt-0.5" />
              Seul le contexte professionnel du service est transmis à l’IA, jamais les données personnelles.
            </p>
          </div>
        </Card>

        {/* Aperçu */}
        <div className="xl:col-span-3 space-y-5">
          {error && (
            <div className="pl-4 border-l-2 border-brand-500 text-stone-700 text-sm">{error}</div>
          )}

          {loading ? (
            <Card>
              <div className="py-16 text-center">
                <div className="mx-auto w-12 h-12 rounded-full border border-stone-200 text-stone-500
                  flex items-center justify-center animate-pulse">
                  <Sparkles size={22} strokeWidth={1.75} />
                </div>
                <p className="mt-4 font-semibold">Gemini rédige votre scénario…</p>
                <p className="text-sm text-stone-500 mt-1">Analyse du contexte du service {form.service}</p>
              </div>
            </Card>
          ) : !scenario ? (
            <Card>
              <EmptyState
                icon={Sparkles}
                title="Aucun scénario généré"
                description="Choisissez les paramètres puis lancez la génération pour obtenir un aperçu."
              />
            </Card>
          ) : (
            <>
              <Card flush>
                <div className="flex items-center justify-between gap-3 px-5 py-3 bg-stone-50 border-b border-stone-200">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
                    <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
                  </div>
                  <p className="text-xs text-stone-500">Aperçu tel que reçu par {previewName}</p>
                  <button
                    onClick={() => setShowHints(!showHints)}
                    className="flex items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900"
                  >
                    {showHints ? <EyeOff size={14} /> : <Eye size={14} />}
                    {showHints ? 'Masquer' : 'Afficher'} les indices
                  </button>
                </div>

                <div className="p-6">
                  <h3 className="text-lg font-semibold">{scenario.objet_email}</h3>
                  <div className="flex items-center gap-3 mt-4 pb-4 border-b border-stone-100">
                    <div className="w-10 h-10 rounded-full bg-stone-200 flex items-center justify-center text-stone-500">
                      <Mail size={18} />
                    </div>
                    <div className="text-sm">
                      <p className="font-medium">
                        {scenario.expediteur || 'Expéditeur généré'}
                      </p>
                      <p className="text-xs text-stone-400">À : {previewName.toLowerCase()}@entreprise-demo.fr</p>
                    </div>
                    <Paperclip size={16} className="ml-auto text-stone-400" />
                  </div>
                  <p className="text-sm text-stone-700 whitespace-pre-line leading-relaxed mt-5">
                    {scenario.corps_email.replaceAll('{{PRENOM}}', previewName)}
                  </p>
                </div>
              </Card>

              {showHints && scenario.indices.length > 0 && (
                <Card title="Indices à repérer" description="Affichés au collaborateur sur la page de sensibilisation">
                  <ol className="space-y-2.5">
                    {scenario.indices.map((hint, i) => (
                      <li key={hint} className="flex gap-3 text-sm">
                        <span className="w-6 h-6 rounded-full border border-stone-300 text-stone-600 text-xs font-medium
                          flex items-center justify-center shrink-0">{i + 1}</span>
                        {hint}
                      </li>
                    ))}
                  </ol>
                </Card>
              )}

              <div className="flex flex-wrap gap-3 justify-end">
                <Button variant="ghost" onClick={() => {
                  navigator.clipboard.writeText(`${scenario.objet_email}\n\n${scenario.corps_email}`)
                  notify('Scénario copié dans le presse-papiers')
                }}>
                  <Copy size={16} /> Copier
                </Button>
                <Button variant="secondary" onClick={handleGenerate}>
                  <RefreshCw size={16} /> Régénérer
                </Button>
                <Button onClick={() => notify(`Campagne créée en brouillon pour ${scenario.nombreDestinataires} destinataires`)}>
                  <Users size={16} /> Créer la campagne ({scenario.nombreDestinataires})
                  <Send size={16} />
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
