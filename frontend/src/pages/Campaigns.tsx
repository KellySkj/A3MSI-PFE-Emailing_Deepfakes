import { useMemo, useState } from 'react'
import {
  Search,
  Mail,
  CheckCircle2,
  Clock,
  CalendarDays,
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
import KpiCard from '../components/dashboard/KpiCard'
import { useAsync } from '../hooks/useAsync'
import { getCampaigns } from '../services/campaignService'
import { downloadCSV, formatDate, formatNumber, formatRate, percent } from '../lib/format'
import type { Campaign, CampaignStatus } from '../types/campaign'

const statusTone: Record<CampaignStatus, BadgeTone> = {
  'Terminée': 'neutral',
  'En cours': 'info',
  'Planifiée': 'soft',
}

const statuses = ['Toutes', 'En cours', 'Planifiée', 'Terminée'] as const

export default function Campaigns() {
  const { data: campaigns, loading } = useAsync(getCampaigns)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<(typeof statuses)[number]>('Toutes')
  const [selected, setSelected] = useState<Campaign | null>(null)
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

  if (loading || !campaigns) return <PageSkeleton />

  const count = (s: CampaignStatus) => campaigns.filter((c) => c.status === s).length

  function exportCSV() {
    downloadCSV('rapport-campagnes.csv', [
      ['Campagne', 'Type', 'Statut', 'Destinataires', 'Délivrés', 'Clics', 'Signalements'],
      ...filtered.map((c) => [c.name, c.type, c.status, c.recipients, c.delivered, c.clicked, c.reported]),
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
        <KpiCard title="Terminées" value={String(count('Terminée'))} icon={CheckCircle2} description="Résultats disponibles" />
        <KpiCard title="En cours" value={String(count('En cours'))} icon={Clock} description="Simulations actives" />
        <KpiCard title="Planifiées" value={String(count('Planifiée'))} icon={CalendarDays} description="Prochaines campagnes" />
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
                {['Campagne', 'Type', 'Période', 'Destinataires', 'Taux de clic', 'Signalements', 'Statut', ''].map((c) => (
                  <th key={c} className="px-5 py-3 font-medium whitespace-nowrap">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id} onClick={() => setSelected(c)}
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
                    {formatDate(c.startDate)} → {formatDate(c.endDate)}
                  </td>
                  <td className="px-5 py-4">{formatNumber(c.recipients)}</td>
                  <td className="px-5 py-4 font-medium whitespace-nowrap">{formatRate(c.clicked, c.delivered)}</td>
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
        onClose={() => setSelected(null)}
        eyebrow="Rapport de campagne"
        title={selected?.name ?? ''}
        subtitle={selected ? `${formatDate(selected.startDate)} — ${formatDate(selected.endDate)} · ${selected.department}` : ''}
        footer={<Button variant="secondary" onClick={() => setSelected(null)}>Fermer</Button>}
      >
        {selected && (
          <>
            {selected.status === 'Planifiée' && (
              <div className="mb-5 pl-4 border-l-2 border-brand-300 text-stone-600 text-sm">
                Cette campagne n’a pas encore démarré : les résultats seront disponibles à partir du {formatDate(selected.startDate)}.
              </div>
            )}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                ['Destinataires', selected.recipients],
                ['Délivrés', selected.delivered],
                ['Clics', selected.clicked],
                ['Signalements', selected.reported],
              ].map(([label, value]) => (
                <div key={label} className="bg-stone-50 rounded-lg p-4">
                  <p className="text-xs text-stone-500">{label}</p>
                  <p className="font-display text-2xl mt-1">{formatNumber(Number(value))}</p>
                </div>
              ))}
            </div>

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
          </>
        )}
      </Modal>
    </div>
  )
}
