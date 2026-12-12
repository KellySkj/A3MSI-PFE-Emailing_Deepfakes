import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, ArrowRight, BookMarked, CheckCircle2, Loader2, Mail, Mic, RefreshCw, Sparkles, Video } from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import LoadError from '../components/ui/LoadError'
import { PageSkeleton } from '../components/ui/Skeleton'
import EmailPreview from '../components/campaigns/EmailPreview'
import SendCampaign from '../components/campaigns/SendCampaign'
import { useToast } from '../components/ui/Toast'
import { useAsync } from '../hooks/useAsync'
import { backendError, generateCampaign, getServices } from '../services/campaignService'
import { saveScenarioFromCampaign } from '../services/scenarioService'
import {
  DIFFICULTY_LEVELS,
  THEMES,
  DEFAULT_DIFFICULTY,
  DEFAULT_THEME,
} from '../lib/scenarioOptions'
import type { CampaignDetail, SendResult } from '../types/campaign'

const channels = [
  { label: 'E-mail', icon: Mail, available: true },
  { label: 'Audio', icon: Mic, available: false },
  { label: 'Vidéo', icon: Video, available: false },
] as const

interface Generated {
  campaign: CampaignDetail
  recipients: number
  firstName: string | null
}

/** Assistant IA branché sur le backend : génération réelle puis envoi. */
export default function AiAssistantLive() {
  const { data: services, loading, error, reload } = useAsync(getServices)
  const [chosen, setChosen] = useState('')
  const [difficulty, setDifficulty] = useState(DEFAULT_DIFFICULTY)
  const [theme, setTheme] = useState(DEFAULT_THEME)
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState<string | null>(null)
  const [result, setResult] = useState<Generated | null>(null)
  const [sent, setSent] = useState<SendResult | null>(null)
  const [savedToLib, setSavedToLib] = useState(false)
  const [savingToLib, setSavingToLib] = useState(false)
  const notify = useToast()

  if (error) return <LoadError onRetry={reload} />
  if (loading || !services) return <PageSkeleton />

  // Par défaut : le premier service qui a un contexte et des employés
  const fallback = services.find((s) => s.hasContext && s.employees > 0) ?? services[0]
  const service = chosen || fallback?.name || ''
  const current = services.find((s) => s.name === service)

  async function handleGenerate() {
    setGenerating(true)
    setGenError(null)
    setSent(null)
    setSavedToLib(false)
    try {
      setResult(await generateCampaign(service, { difficulty, theme }))
    } catch (e) {
      setGenError(backendError(e, 'Impossible de générer la campagne. Vérifiez le terminal FastAPI.'))
    } finally {
      setGenerating(false)
    }
  }

  async function handleSaveToLibrary() {
    if (!result) return
    setSavingToLib(true)
    try {
      await saveScenarioFromCampaign(result.campaign.id)
      setSavedToLib(true)
      notify('Scénario ajouté à la bibliothèque')
    } catch (e) {
      notify(backendError(e, 'Impossible d’enregistrer le scénario.'))
    } finally {
      setSavingToLib(false)
    }
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Outils"
        title="Assistant IA"
        description="Générez avec Gemini une simulation adaptée au contexte d’un service, vérifiez-la, puis envoyez-la."
      />

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5 items-start">
        {/* Paramètres */}
        <Card className="xl:col-span-2 xl:sticky xl:top-28" title="Nouvelle campagne">
          <div className="space-y-5">
            <div>
              <p className="text-sm font-medium mb-2">Canal</p>
              <div className="grid grid-cols-3 gap-2">
                {channels.map(({ label, icon: Icon, available }) => (
                  <div
                    key={label}
                    aria-disabled={!available}
                    className={`relative p-3 rounded-lg border text-sm flex flex-col items-center gap-1.5
                      ${available ? 'border-stone-900 text-stone-900' : 'border-stone-200 opacity-50'}`}
                  >
                    <Icon size={20} />
                    {label}
                    {!available && <span className="absolute -top-2 right-1 text-[10px] bg-stone-800 text-stone-50 px-1.5 rounded">bientôt</span>}
                  </div>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="text-sm font-medium">Service ciblé</span>
              <select
                value={service}
                onChange={(e) => setChosen(e.target.value)}
                disabled={generating}
                className="mt-2 w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm bg-surface"
              >
                {services.map((s) => (
                  <option key={s.name} value={s.name} disabled={s.employees === 0}>
                    {s.name} ({s.employees} collaborateur{s.employees > 1 ? 's' : ''})
                  </option>
                ))}
              </select>
            </label>

            {current && !current.hasContext && (
              <p className="pl-3 border-l-2 border-brand-300 text-xs text-stone-600">
                Ce service n’a pas encore de description : Gemini produira un scénario générique.{' '}
                <Link to={`/settings?tab=services&service=${encodeURIComponent(current.name)}`}
                  className="font-medium text-stone-800 underline underline-offset-2">
                  Renseigner son contexte
                </Link>
              </p>
            )}

            <label className="block">
              <span className="text-sm font-medium">Thématique</span>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                disabled={generating}
                className="mt-2 w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm bg-surface"
              >
                {THEMES.map((t) => (
                  <option key={t.key} value={t.key}>{t.label}</option>
                ))}
              </select>
              <p className="text-xs text-stone-500 mt-1">
                {THEMES.find((t) => t.key === theme)?.hint}
              </p>
            </label>

            <label className="block">
              <span className="text-sm font-medium">Difficulté</span>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                disabled={generating}
                className="mt-2 w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm bg-surface"
              >
                {DIFFICULTY_LEVELS.map((d) => (
                  <option key={d.key} value={d.key}>{d.label}</option>
                ))}
              </select>
              <p className="text-xs text-stone-500 mt-1">
                {DIFFICULTY_LEVELS.find((d) => d.key === difficulty)?.hint}
              </p>
            </label>

            <Button className="w-full py-3" onClick={handleGenerate} disabled={generating || !current?.employees}>
              {generating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              {generating ? 'Génération en cours…' : result ? 'Générer un autre scénario' : 'Générer la campagne'}
            </Button>

            <p className="text-xs text-stone-400 flex gap-2">
              <AlertTriangle size={14} className="shrink-0 mt-0.5" />
              Seul le contexte professionnel du service est transmis à l’IA, jamais les données personnelles.
            </p>
          </div>
        </Card>

        {/* Aperçu et envoi */}
        <div className="xl:col-span-3 space-y-5">
          {genError && (
            <div className="pl-4 border-l-2 border-brand-500 text-stone-700 text-sm">{genError}</div>
          )}

          {generating ? (
            <Card>
              <div className="py-16 text-center">
                <div className="mx-auto w-12 h-12 rounded-full border border-stone-200 text-stone-500
                  flex items-center justify-center animate-pulse">
                  <Sparkles size={22} strokeWidth={1.75} />
                </div>
                <p className="mt-4 font-semibold">Gemini rédige votre scénario…</p>
                <p className="text-sm text-stone-500 mt-1">Cela prend généralement 10 à 30 secondes.</p>
              </div>
            </Card>
          ) : !result ? (
            <Card>
              <EmptyState
                icon={Sparkles}
                title="Aucune campagne générée"
                description="Choisissez un service puis lancez la génération. Rien n’est envoyé sans votre confirmation."
              />
            </Card>
          ) : (
            <>
              {(result.campaign.theme || result.campaign.difficulty) && (
                <div className="flex flex-wrap gap-2">
                  {result.campaign.theme && <Badge tone="soft">{result.campaign.theme}</Badge>}
                  {result.campaign.difficulty && <Badge tone="neutral">{result.campaign.difficulty}</Badge>}
                </div>
              )}
              <EmailPreview campaign={result.campaign} previewName={result.firstName ?? 'Camille'} />

              {sent ? (
                <Card>
                  <div className="flex items-center gap-4 flex-wrap">
                    <CheckCircle2 size={22} className="text-stone-500" />
                    <div className="flex-1 min-w-[200px]">
                      <p className="font-semibold">Campagne envoyée</p>
                      <p className="text-sm text-stone-500">
                        {sent.sent} e-mail(s) envoyé(s){sent.failed > 0 ? `, ${sent.failed} échec(s)` : ''}.
                        Les clics apparaîtront dans la page Campagnes.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3 justify-end">
                      <Button variant="ghost" onClick={handleSaveToLibrary} disabled={savingToLib || savedToLib}>
                        {savingToLib ? <Loader2 size={16} className="animate-spin" /> : <BookMarked size={16} />}
                        {savedToLib ? 'Dans la bibliothèque' : 'Enregistrer'}
                      </Button>
                      <Link to="/campaigns">
                        <Button variant="secondary">Suivre les résultats <ArrowRight size={16} /></Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ) : (
                <Card>
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="text-sm text-stone-600 max-w-sm">
                      Campagne enregistrée au statut <strong>Prête</strong>. Vous pouvez l’envoyer maintenant
                      ou plus tard depuis la page Campagnes.
                    </div>
                    <div className="flex flex-wrap gap-3 justify-end items-start">
                      <Button variant="ghost" onClick={handleSaveToLibrary} disabled={savingToLib || savedToLib}>
                        {savingToLib ? <Loader2 size={16} className="animate-spin" /> : <BookMarked size={16} />}
                        {savedToLib ? 'Dans la bibliothèque' : 'Enregistrer'}
                      </Button>
                      <Button variant="secondary" onClick={handleGenerate}>
                        <RefreshCw size={16} /> Régénérer
                      </Button>
                      <SendCampaign campaignId={result.campaign.id} recipients={result.recipients} onSent={setSent} />
                    </div>
                  </div>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
