import { useMemo, useState } from 'react'
import {
  Search,
  Mail,
  CheckCircle2,
  Clock,
  MousePointerClick,
  Download,
  Plus,
  ChevronRight,
  Video,
  SearchX,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge, { type BadgeTone } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import ProgressBar from '../components/ui/ProgressBar'
import EmptyState from '../components/ui/EmptyState'
import { PageSkeleton } from '../components/ui/Skeleton'
import LoadError from '../components/ui/LoadError'
import ReadyCampaignActions from '../components/campaigns/ReadyCampaignActions'
import { isMocked } from '../services/api'
import KpiCard from '../components/dashboard/KpiCard'
import { useAsync } from '../hooks/useAsync'
import { getCampaigns } from '../services/campaignService'
import { downloadCSV, formatDate, formatNumber, formatRate, percent } from '../lib/format'
import type { Campaign, CampaignStatus } from '../types/campaign'

const statusTone: Record<CampaignStatus, BadgeTone> = {
  'Brouillon': 'neutral',
  'Prête': 'soft',
  'Programmée': 'info',
  'Envoi en cours': 'info',
  'Envoyée': 'neutral',
  'Échec': 'accent',
}

const statuses = ['Toutes', 'Prête', 'Programmée', 'Envoi en cours', 'Envoyée', 'Échec'] as const

/** Date + heure locales, pour les échéances programmées. */
const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })

/** Date d'envoi (ou de création), suivie de la fin de période si elle existe. */
const period = (c: Campaign) =>
  c.endDate ? `${formatDate(c.startDate)} → ${formatDate(c.endDate)}` : formatDate(c.startDate)

export default function Campaigns() {
  // Rafraîchi toutes les 15 s et au retour sur l'onglet (suivi des clics en direct)
  const { data: campaigns, loading, error, reload } = useAsync(getCampaigns, { refreshMs: 15_000 })
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<(typeof statuses)[number]>('Toutes')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  // On garde l'identifiant : la fenêtre suit ainsi les chiffres rafraîchis
  const selected = campaigns?.find((c) => c.id === selectedId) ?? null
  const navigate = useNavigate()

  const filtered = useMemo(
    () =>
      (campaigns ?? []).filter(
        (c) =>
          c.name.toLowerCase().includes(search.trim().toLowerCase()) &&
          (status === 'Toutes' || c.status === status),
      ),
    [campaigns, search, status],
  )

  if (error) return <LoadError onRetry={reload} />
  if (loading || !campaigns) return <PageSkeleton />

  const count = (s: CampaignStatus) => campaigns.filter((c) => c.status === s).length
  const delivered = campaigns.reduce((t, c) => t + c.delivered, 0)
  const clicked = campaigns.reduce((t, c) => t + c.clicked, 0)

  function exportCSV() {
    downloadCSV('rapport-campagnes.csv', [
      ['Campagne', 'Type', 'Statut', 'Destinataires', 'Délivrés', 'Ont cliqué', 'Clics au total', 'Signalements'],
      ...filtered.map((c) => [c.name, c.type, c.status, c.recipients, c.delivered, c.clicked, c.totalClicks ?? c.clicked, c.reported ?? 'non mesuré']),
    ])
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Gestion des simulations"
        title="Campagnes"
        description="Consultez et analysez vos campagnes de sensibilisation cyber."
        actions={
          <>
            <Button variant="secondary" onClick={exportCSV}><Download size={17} /> Exporter</Button>
            <Button onClick={() => navigate('/ai')}><Plus size={17} /> Nouvelle campagne</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <KpiCard title="Total des campagnes" value={String(campaigns.length)} icon={Mail} description="Toutes les campagnes" />
        <KpiCard title="Envoyées" value={String(count('Envoyée'))} icon={CheckCircle2} description="Résultats disponibles" />
        <KpiCard title="Prêtes à envoyer" value={String(count('Prête'))} icon={Clock} description="En attente de validation" />
        <KpiCard title="Taux de clic" value={formatRate(clicked, delivered)} icon={MousePointerClick}
          description={`${formatNumber(clicked)} personne(s) sur ${formatNumber(delivered)} destinataires`} />
      </div>

      <Card flush>
        <div className="p-5 flex items-center justify-between gap-4 flex-wrap border-b border-stone-100">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher une campagne…"
              aria-label="Rechercher une campagne"
              className="w-full pl-10 pr-4 py-2.5 border border-stone-200 rounded-lg text-sm
                outline-none focus:border-stone-400"
            />
          </div>

          <div className="flex bg-stone-100 rounded-lg p-1" role="group" aria-label="Filtrer par statut">
            {statuses.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                aria-pressed={status === s}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                  ${status === s ? 'bg-surface text-stone-900 shadow-[0_0_0_1px_var(--color-stone-200)]' : 'text-stone-500 hover:text-stone-700'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 text-stone-500 text-xs uppercase tracking-wide">
              <tr>
                {['Campagne', 'Type', 'Date', 'Destinataires', 'Taux de clic', 'Clics', 'Signalements', 'Statut', ''].map((c) => (
                  <th key={c} className="px-5 py-3 font-medium whitespace-nowrap">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} onClick={() => setSelectedId(c.id)}
                  className="border-t border-stone-100 hover:bg-stone-50 cursor-pointer group">
                  <td className="px-5 py-4">
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-xs text-stone-400 mt-0.5">{c.department}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 text-stone-600">
                      {c.type === 'Deepfake' ? <Video size={15} strokeWidth={1.75} className="text-stone-400" /> : <Mail size={15} strokeWidth={1.75} className="text-stone-400" />}
                      {c.type}
                    </span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap text-stone-500">
                    {period(c)}
                  </td>
                  <td className="px-5 py-4">{formatNumber(c.recipients)}</td>
                  <td className="px-5 py-4 font-medium whitespace-nowrap">{formatRate(c.clicked, c.delivered)}</td>
                  <td className="px-5 py-4 text-stone-600" title="Nombre total de clics (une personne peut cliquer plusieurs fois)">
                    {formatNumber(c.totalClicks ?? c.clicked)}
                  </td>
                  <td className="px-5 py-4 font-medium text-stone-700 whitespace-nowrap">{formatRate(c.reported, c.delivered)}</td>
                  <td className="px-5 py-4"><Badge tone={statusTone[c.status]}>{c.status}</Badge></td>
                  <td className="px-5 py-4 text-right">
                    <ChevronRight size={18} className="text-stone-300 group-hover:text-stone-700 inline" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <EmptyState icon={SearchX} title="Aucune campagne trouvée"
              description="Essayez un autre mot-clé ou un autre statut." />
          )}
        </div>

        <div className="px-5 py-4 border-t border-stone-100 text-sm text-stone-500">
          {filtered.length} campagne(s) affichée(s)
        </div>
      </Card>

      <Modal
        open={!!selected}
        onClose={() => setSelectedId(null)}
        eyebrow="Rapport de campagne"
        title={selected?.name ?? ''}
        subtitle={selected ? `${period(selected)} · ${selected.department}` : ''}
        footer={<Button variant="secondary" onClick={() => setSelectedId(null)}>Fermer</Button>}
      >
        {selected && (
          <>
            {(selected.status === 'Prête' || selected.status === 'Brouillon') && (
              <div className="mb-5 pl-4 border-l-2 border-brand-300 text-stone-600 text-sm">
                Cette campagne n’a pas encore été envoyée : vérifiez le mail puis lancez l’envoi ci-dessous.
              </div>
            )}
            {selected.status === 'Programmée' && selected.scheduledAt && (
              <div className="mb-5 pl-4 border-l-2 border-petrol text-stone-600 text-sm">
                Envoi programmé pour le <strong>{formatDateTime(selected.scheduledAt)}</strong>.
                Il partira automatiquement si le serveur est en marche à cette heure-là.
              </div>
            )}
            {selected.status === 'Échec' && (
              <div className="mb-5 pl-4 border-l-2 border-brand-500 text-stone-600 text-sm">
                L’envoi a échoué pour une partie des destinataires. Consultez les journaux du serveur.
              </div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                ['Destinataires', selected.recipients],
                ['Délivrés', selected.delivered],
                ['Ont cliqué', selected.clicked],
                ['Signalements', selected.reported],
              ].map(([label, value]) => (
                <div key={label} className="bg-stone-50 rounded-lg p-4">
                  <p className="text-xs text-stone-500">{label}</p>
                  <p className="font-display text-2xl mt-1">{value === null ? '—' : formatNumber(Number(value))}</p>
                </div>
              ))}
            </div>

            {selected.totalClicks !== undefined && (
              <p className="mt-3 text-xs text-stone-500">
                {formatNumber(selected.totalClicks)} clic(s) au total : une même personne peut cliquer plusieurs fois.
              </p>
            )}
            {selected.reported === null && (
              <p className="mt-3 text-xs text-stone-500">Le signalement n’est pas encore mesuré pour les campagnes réelles.</p>
            )}

            <div className="mt-7 space-y-5">
              {[
                { label: 'Taux de délivrance', value: selected.delivered, total: selected.recipients, color: 'bg-stone-400' },
                { label: 'Taux de clic', value: selected.clicked, total: selected.delivered, color: 'bg-brand-500' },
                { label: 'Taux de signalement', value: selected.reported, total: selected.delivered, color: 'bg-petrol' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-2">
                    <span>{item.label}</span>
                    <strong>{formatRate(item.value, item.total)}</strong>
                  </div>
                  <ProgressBar value={percent(item.value, item.total)} color={item.color} />
                </div>
              ))}
            </div>

            {(selected.status === 'Prête' || selected.status === 'Programmée') && !isMocked('campaigns') && (
              <ReadyCampaignActions key={selected.id} campaign={selected} onSent={reload} />
            )}
          </>
        )}
      </Modal>
    </div>
  )
}
