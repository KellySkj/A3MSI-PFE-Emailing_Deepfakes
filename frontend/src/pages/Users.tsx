import { useMemo, useState } from 'react'
import {
  Search,
  Users as UsersIcon,
  AlertTriangle,
  GraduationCap,
  Flag,
  Download,
  ChevronRight,
  Mail,
  Briefcase,
  Building2,
  UserX,
} from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Avatar from '../components/ui/Avatar'
import EmptyState from '../components/ui/EmptyState'
import ProgressBar from '../components/ui/ProgressBar'
import { PageSkeleton } from '../components/ui/Skeleton'
import KpiCard from '../components/dashboard/KpiCard'
import { useAsync } from '../hooks/useAsync'
import { getEmployees } from '../services/employeeService'
import { downloadCSV, formatDate, formatRate, percent } from '../lib/format'
import { riskOrder, riskTone } from '../lib/risk'
import LoadError from '../components/ui/LoadError'
import type { EmployeeStats, RiskLevel } from '../types/employee'

/** Affiche « — » pour une valeur pas encore mesurée par le backend. */
const orDash = (value: number | null) => (value === null ? '—' : String(value))

export default function Users() {
  const { data: employees, loading, error, reload } = useAsync(getEmployees, { refreshMs: 30_000 })
  const [search, setSearch] = useState('')
  const [service, setService] = useState('Tous')
  const [risk, setRisk] = useState<RiskLevel | 'Tous'>('Tous')
  const [selected, setSelected] = useState<EmployeeStats | null>(null)

  const services = useMemo(
    () => [...new Set((employees ?? []).map((e) => e.service))].sort(),
    [employees],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (employees ?? [])
      .filter(
        (e) =>
          (!q || `${e.prenom} ${e.nom} ${e.email} ${e.poste}`.toLowerCase().includes(q)) &&
          (service === 'Tous' || e.service === service) &&
          (risk === 'Tous' || e.risk === risk),
      )
      .sort((a, b) => riskOrder.indexOf(a.risk) - riskOrder.indexOf(b.risk))
  }, [employees, search, service, risk])

  if (error) return <LoadError onRetry={reload} />
  if (loading || !employees) return <PageSkeleton />

  const active = employees.filter((e) => e.actif).length
  const highRisk = employees.filter((e) => e.risk === 'Élevé').length
  const trainingMeasured = employees.every((e) => e.trainingsCompleted !== null)
  const trained = employees.filter((e) => (e.trainingsCompleted ?? 0) > 0).length
  const totalCampaigns = employees.reduce((t, e) => t + e.campaignsReceived, 0)
  const totalReports = employees.some((e) => e.reports === null)
    ? null
    : employees.reduce((t, e) => t + (e.reports ?? 0), 0)

  function exportCSV() {
    downloadCSV('collaborateurs.csv', [
      ['Prénom', 'Nom', 'E-mail', 'Service', 'Poste', 'Simulations', 'Clics', 'Signalements', 'Formations', 'Risque'],
      ...filtered.map((e) => [
        e.prenom, e.nom, e.email, e.service, e.poste,
        e.campaignsReceived, e.clicks, e.reports ?? 'non mesuré', e.trainingsCompleted ?? 'non suivi', e.risk,
      ]),
    ])
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Organisation"
        title="Collaborateurs"
        description="Suivez le niveau de vigilance de chaque collaborateur importé depuis l’annuaire (Active Directory)."
        actions={
          <Button variant="secondary" onClick={exportCSV}>
            <Download size={17} /> Exporter
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <KpiCard title="Collaborateurs actifs" value={String(active)} icon={UsersIcon}
          description={`${services.length} service(s)`} />
        <KpiCard title="Profils à risque élevé" value={String(highRisk)} icon={AlertTriangle}
          description="À accompagner en priorité" />
        <KpiCard title="Taux de signalement" value={formatRate(totalReports, totalCampaigns)} icon={Flag}
          description={totalReports === null ? 'Pas encore mesuré' : 'Sur toutes les simulations'} />
        <KpiCard title="Formés au moins une fois"
          value={trainingMeasured ? formatRate(trained, employees.length) : '—'} icon={GraduationCap}
          description={trainingMeasured ? `${trained} / ${employees.length} collaborateurs` : 'Pas encore suivi'} />
      </div>

      <Card flush>
        <div className="p-5 flex items-center gap-3 flex-wrap border-b border-stone-100">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Nom, e-mail, poste…"
              aria-label="Rechercher un collaborateur"
              className="w-full pl-10 pr-4 py-2.5 border border-stone-200 rounded-lg text-sm
                outline-none focus:border-stone-400"
            />
          </div>

          <select
            value={service}
            onChange={(e) => setService(e.target.value)}
            aria-label="Filtrer par service"
            className="border border-stone-200 rounded-lg px-3 py-2.5 text-sm bg-surface"
          >
            <option value="Tous">Tous les services</option>
            {services.map((s) => <option key={s}>{s}</option>)}
          </select>

          <div className="flex bg-stone-100 rounded-lg p-1" role="group" aria-label="Filtrer par niveau de risque">
            {(['Tous', ...riskOrder] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRisk(r)}
                aria-pressed={risk === r}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                  ${risk === r ? 'bg-surface text-stone-900 shadow-[0_0_0_1px_var(--color-stone-200)]' : 'text-stone-500 hover:text-stone-700'}`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-stone-50 text-stone-500 text-xs uppercase tracking-wide">
              <tr>
                {['Collaborateur', 'Service', 'Simulations', 'Clics', 'Signalements', 'Formations', 'Risque', ''].map((c) => (
                  <th key={c} className="px-5 py-3 font-medium whitespace-nowrap">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr
                  key={e.object_id}
                  onClick={() => setSelected(e)}
                  className="border-t border-stone-100 hover:bg-stone-50 cursor-pointer group"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar prenom={e.prenom} nom={e.nom} />
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{e.prenom} {e.nom}</p>
                        <p className="text-xs text-stone-400 truncate">{e.poste}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-stone-600">{e.service}</td>
                  <td className="px-5 py-3.5">{e.campaignsReceived}</td>
                  <td title="Simulations où la personne a cliqué"
                    className={`px-5 py-3.5 font-medium ${e.clicks > 0 ? 'text-brand-600' : 'text-stone-400'}`}>
                    {e.clicks}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-stone-700">{orDash(e.reports)}</td>
                  <td className="px-5 py-3.5">{orDash(e.trainingsCompleted)}</td>
                  <td className="px-5 py-3.5"><Badge tone={riskTone[e.risk]}>{e.risk}</Badge></td>
                  <td className="px-5 py-3.5 text-right">
                    <ChevronRight size={18} className="text-stone-300 group-hover:text-stone-700 inline" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <EmptyState
              icon={UserX}
              title="Aucun collaborateur trouvé"
              description="Modifiez la recherche ou les filtres."
              action={
                <Button variant="secondary" onClick={() => { setSearch(''); setService('Tous'); setRisk('Tous') }}>
                  Réinitialiser les filtres
                </Button>
              }
            />
          )}
        </div>

        <div className="px-5 py-4 border-t border-stone-100 text-sm text-stone-500">
          {filtered.length} collaborateur(s) affiché(s) sur {employees.length}
        </div>
      </Card>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        eyebrow="Fiche collaborateur"
        title={selected ? `${selected.prenom} ${selected.nom}` : ''}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelected(null)}>Fermer</Button>
            <Button><GraduationCap size={17} /> Assigner une formation</Button>
          </>
        }
      >
        {selected && <EmployeeDetail employee={selected} />}
      </Modal>
    </div>
  )
}

function EmployeeDetail({ employee: e }: { employee: EmployeeStats }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar prenom={e.prenom} nom={e.nom} size="lg" />
        <div className="space-y-1 text-sm text-stone-600">
          <p className="flex items-center gap-2"><Mail size={15} className="text-stone-400" />{e.email}</p>
          <p className="flex items-center gap-2"><Briefcase size={15} className="text-stone-400" />{e.poste}</p>
          <p className="flex items-center gap-2"><Building2 size={15} className="text-stone-400" />{e.service}</p>
        </div>
        <div className="ml-auto"><Badge tone={riskTone[e.risk]}>Risque {e.risk.toLowerCase()}</Badge></div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          ['Simulations', e.campaignsReceived],
          ['Simulations cliquées', e.clicks],
          ['Signalements', e.reports],
          ['Formations', e.trainingsCompleted],
        ].map(([label, value]) => (
          <div key={label} className="bg-stone-50 rounded-lg p-4">
            <p className="text-xs text-stone-500">{label}</p>
            <p className="font-display text-2xl mt-1">{orDash(value as number | null)}</p>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1.5">
            <span>Taux de clic</span>
            <strong>{formatRate(e.clicks, e.campaignsReceived)}</strong>
          </div>
          <ProgressBar value={percent(e.clicks, e.campaignsReceived)} color="bg-brand-500" />
        </div>
        <div>
          <div className="flex justify-between text-sm mb-1.5">
            <span>Taux de signalement</span>
            <strong>{formatRate(e.reports, e.campaignsReceived)}</strong>
          </div>
          <ProgressBar value={percent(e.reports, e.campaignsReceived)} color="bg-petrol" />
        </div>
      </div>

      <p className="text-xs text-stone-400">
        {e.totalClicks !== undefined && e.totalClicks > e.clicks && <>{e.totalClicks} clics au total · </>}
        Dernière activité : {e.lastActivity ? formatDate(e.lastActivity) : 'aucune'} · Identifiant AD : {e.object_id}
      </p>
    </div>
  )
}
