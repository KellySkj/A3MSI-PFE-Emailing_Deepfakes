import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookMarked, CheckCircle2, Archive, ArchiveRestore, Eye, Send, Trash2, Undo2, Loader2 } from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge, { type BadgeTone } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import EmptyState from '../components/ui/EmptyState'
import LoadError from '../components/ui/LoadError'
import { PageSkeleton } from '../components/ui/Skeleton'
import EmailPreview from '../components/campaigns/EmailPreview'
import { useToast } from '../components/ui/Toast'
import { useAsync } from '../hooks/useAsync'
import { formatDate } from '../lib/format'
import { backendError, getServices } from '../services/campaignService'
import {
  getScenarios,
  updateScenarioStatus,
  deleteScenario,
  launchScenario,
  scenarioToDetail,
  type Scenario,
  type ScenarioStatus,
} from '../services/scenarioService'

const statusTone: Record<ScenarioStatus, BadgeTone> = {
  Brouillon: 'neutral',
  Validé: 'info',
  Archivé: 'soft',
}

const filters = ['Tous', 'Brouillon', 'Validé', 'Archivé'] as const

export default function Library() {
  const { data: scenarios, loading, error, reload } = useAsync(() => getScenarios())
  const [filter, setFilter] = useState<(typeof filters)[number]>('Tous')
  const [preview, setPreview] = useState<Scenario | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Scenario | null>(null)
  const [launchTarget, setLaunchTarget] = useState<Scenario | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)
  const notify = useToast()
  const navigate = useNavigate()

  const filtered = useMemo(
    () => (scenarios ?? []).filter((s) => filter === 'Tous' || s.status === filter),
    [scenarios, filter],
  )

  if (error) return <LoadError onRetry={reload} />
  if (loading || !scenarios) return <PageSkeleton />

  const count = (s: ScenarioStatus) => scenarios.filter((x) => x.status === s).length

  async function changeStatus(s: Scenario, status: ScenarioStatus, message: string) {
    setBusyId(s.id)
    try {
      await updateScenarioStatus(s.id, status)
      notify(message)
      reload()
    } catch {
      notify('Action impossible. Réessayez.')
    } finally {
      setBusyId(null)
    }
  }

  async function doDelete(s: Scenario) {
    setBusyId(s.id)
    try {
      await deleteScenario(s.id)
      notify('Scénario supprimé')
      setConfirmDelete(null)
      reload()
    } catch {
      notify('Suppression impossible. Réessayez.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Outils"
        title="Bibliothèque de scénarios"
        description="Réutilisez vos scénarios validés pour lancer de nouvelles campagnes, sans régénérer avec l’IA."
      />

      <Card flush>
        <div className="p-5 flex items-center justify-between gap-4 flex-wrap border-b border-stone-100">
          <p className="text-sm text-stone-500">
            {scenarios.length} scénario(s) · {count('Validé')} validé(s)
          </p>
          <div className="flex bg-stone-100 rounded-lg p-1" role="group" aria-label="Filtrer par statut">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                  ${filter === f ? 'bg-surface text-stone-900 shadow-[0_0_0_1px_var(--color-stone-200)]' : 'text-stone-500 hover:text-stone-700'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={BookMarked}
            title="Aucun scénario"
            description="Depuis l’Assistant IA, générez une campagne puis cliquez sur « Enregistrer » pour l’ajouter ici."
          />
        ) : (
          <ul>
            {filtered.map((s) => {
              const busy = busyId === s.id
              return (
                <li key={s.id} className="border-t border-stone-100 first:border-t-0 px-5 py-4
                  flex items-start justify-between gap-4 flex-wrap">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{s.title}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <Badge tone={statusTone[s.status]}>{s.status}</Badge>
                      {s.theme && <Badge tone="soft">{s.theme}</Badge>}
                      {s.difficulty && <Badge tone="neutral">{s.difficulty}</Badge>}
                    </div>
                    <p className="text-xs text-stone-400 mt-2">
                      {s.sourceService ? `Conçu pour ${s.sourceService} · ` : ''}Ajouté le {formatDate(s.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 justify-end">
                    {s.status !== 'Archivé' && (
                      <Button onClick={() => setLaunchTarget(s)} disabled={busy}>
                        <Send size={16} /> Lancer
                      </Button>
                    )}
                    <Button variant="ghost" onClick={() => setPreview(s)} disabled={busy}>
                      <Eye size={16} /> Aperçu
                    </Button>

                    {s.status !== 'Validé' && (
                      <Button variant="ghost" disabled={busy}
                        onClick={() => changeStatus(s, 'Validé', 'Scénario validé')}>
                        {busy ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />} Valider
                      </Button>
                    )}
                    {s.status === 'Validé' && (
                      <Button variant="ghost" disabled={busy}
                        onClick={() => changeStatus(s, 'Brouillon', 'Scénario remis en brouillon')}>
                        <Undo2 size={16} /> Dévalider
                      </Button>
                    )}

                    {s.status !== 'Archivé' ? (
                      <Button variant="ghost" disabled={busy}
                        onClick={() => changeStatus(s, 'Archivé', 'Scénario archivé')}>
                        <Archive size={16} /> Archiver
                      </Button>
                    ) : (
                      <Button variant="ghost" disabled={busy}
                        onClick={() => changeStatus(s, 'Brouillon', 'Scénario désarchivé')}>
                        <ArchiveRestore size={16} /> Désarchiver
                      </Button>
                    )}

                    <Button variant="ghost" className="text-brand-700 hover:bg-brand-50" disabled={busy}
                      onClick={() => setConfirmDelete(s)}>
                      <Trash2 size={16} /> Supprimer
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      {/* Aperçu du mail */}
      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        eyebrow="Scénario"
        title={preview?.title ?? ''}
        subtitle={preview ? [preview.theme, preview.difficulty].filter(Boolean).join(' · ') : ''}
        footer={<Button variant="secondary" onClick={() => setPreview(null)}>Fermer</Button>}
      >
        {preview && <EmailPreview campaign={scenarioToDetail(preview)} />}
      </Modal>

      {/* Confirmation de suppression */}
      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        eyebrow="Supprimer"
        title="Supprimer ce scénario ?"
        subtitle={confirmDelete?.title ?? ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDelete(null)}>Annuler</Button>
            <Button variant="danger" disabled={busyId === confirmDelete?.id}
              onClick={() => confirmDelete && doDelete(confirmDelete)}>
              {busyId === confirmDelete?.id ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
              Supprimer définitivement
            </Button>
          </>
        }
      >
        <p className="text-sm text-stone-600">
          Cette action est définitive. Les campagnes déjà lancées à partir de ce scénario ne sont pas affectées.
        </p>
      </Modal>

      {/* Lancer une campagne à partir d'un scénario */}
      {launchTarget && (
        <LaunchDialog
          scenario={launchTarget}
          onClose={() => setLaunchTarget(null)}
          onLaunched={() => {
            setLaunchTarget(null)
            notify('Campagne créée, prête à envoyer')
            navigate('/campaigns')
          }}
        />
      )}
    </div>
  )
}

function LaunchDialog({
  scenario,
  onClose,
  onLaunched,
}: {
  scenario: Scenario
  onClose: () => void
  onLaunched: () => void
}) {
  const { data: services, error, reload } = useAsync(getServices)
  const [service, setService] = useState('')
  const [launching, setLaunching] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const options = services ?? []
  // Service par défaut : celui d'origine s'il a des employés, sinon le premier disponible.
  const fallback =
    options.find((o) => o.name === scenario.sourceService && o.employees > 0) ??
    options.find((o) => o.employees > 0) ??
    options[0]
  const chosen = service || fallback?.name || ''
  const current = options.find((o) => o.name === chosen)

  async function launch() {
    setLaunching(true)
    setErr(null)
    try {
      await launchScenario(scenario.id, chosen)
      onLaunched()
    } catch (e) {
      setErr(backendError(e, 'Impossible de lancer la campagne.'))
      setLaunching(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      eyebrow="Réutiliser"
      title="Lancer une campagne"
      subtitle={scenario.title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={launching}>Annuler</Button>
          <Button onClick={launch} disabled={launching || !current?.employees}>
            {launching ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            Créer la campagne
          </Button>
        </>
      }
    >
      {error ? (
        <LoadError onRetry={reload} />
      ) : !services ? (
        <Loader2 size={20} className="animate-spin text-stone-400 mx-auto my-6" />
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-stone-600">
            Une nouvelle campagne <strong>Prête</strong> sera créée avec ce scénario pour le service choisi,
            puis envoyée depuis la page Campagnes. Rien n’est envoyé maintenant.
          </p>
          <label className="block">
            <span className="text-sm font-medium">Service cible</span>
            <select
              value={chosen}
              onChange={(e) => setService(e.target.value)}
              disabled={launching}
              className="mt-2 w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm bg-surface"
            >
              {options.map((o) => (
                <option key={o.name} value={o.name} disabled={o.employees === 0}>
                  {o.name} ({o.employees} collaborateur{o.employees > 1 ? 's' : ''})
                </option>
              ))}
            </select>
          </label>
          {scenario.sourceService && scenario.sourceService !== chosen && (
            <p className="pl-3 border-l-2 border-brand-300 text-xs text-stone-600">
              Ce scénario a été conçu pour <strong>{scenario.sourceService}</strong> : le prétexte peut
              moins coller à un autre service.
            </p>
          )}
          {err && <p className="text-sm text-brand-700">{err}</p>}
        </div>
      )}
    </Modal>
  )
}
