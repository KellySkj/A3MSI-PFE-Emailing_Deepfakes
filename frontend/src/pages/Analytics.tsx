import { useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts'
import {
  MousePointerClick,
  Flag,
  Timer,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Lightbulb,
  Table2,
  ChartColumn,
} from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import ChartTooltip from '../components/ui/ChartTooltip'
import { legendText } from '../components/ui/legendText'
import ProgressBar from '../components/ui/ProgressBar'
import Badge from '../components/ui/Badge'
import { PageSkeleton } from '../components/ui/Skeleton'
import LoadError from '../components/ui/LoadError'
import { isMocked } from '../services/api'
import KpiCard from '../components/dashboard/KpiCard'
import { useAsync } from '../hooks/useAsync'
import { useTheme } from '../theme/ThemeProvider'
import { getCampaigns, getMonthlyStats } from '../services/campaignService'
import { getEmployees } from '../services/employeeService'
import { percent } from '../lib/format'
import { riskOrder, riskTone } from '../lib/risk'

// Palette validée daltonisme (voir skill dataviz) — même couleur = même série partout

const loadAll = () => Promise.all([getMonthlyStats(), getEmployees(), getCampaigns()])

export default function Analytics() {
  // Couleurs des graphiques selon le mode clair/sombre (palette validée daltonisme)
  const { chart: COLORS } = useTheme()
  const axis = { fontSize: 12, axisLine: false, tickLine: false, stroke: COLORS.axis } as const
  const { data, loading, error, reload } = useAsync(loadAll)
  const [range, setRange] = useState<3 | 6>(6)
  const [showTable, setShowTable] = useState(false)

  const computed = useMemo(() => {
    if (!data) return null
    const [monthly, employees, campaigns] = data

    // Par service : taux calculés à partir des collaborateurs
    const byService = Object.values(
      employees.reduce<Record<string, { name: string; sent: number; clicks: number; reports: number | null }>>(
        (acc, e) => {
          acc[e.service] ??= { name: e.service, sent: 0, clicks: 0, reports: 0 }
          const group = acc[e.service]
          group.sent += e.campaignsReceived
          group.clicks += e.clicks
          // Une seule valeur non mesurée rend le taux du service non mesuré
          group.reports = group.reports === null || e.reports === null ? null : group.reports + e.reports
          return acc
        },
        {},
      ),
    )
      .map((s) => ({
        name: s.name,
        clicks: +percent(s.clicks, s.sent).toFixed(1),
        reports: s.reports === null ? null : +percent(s.reports, s.sent).toFixed(1),
      }))
      .sort((a, b) => b.clicks - a.clicks)

    // Email vs Deepfake
    const byType = (['Email', 'Deepfake'] as const).map((type) => {
      const list = campaigns.filter((c) => c.type === type && c.delivered > 0)
      const delivered = list.reduce((t, c) => t + c.delivered, 0)
      return {
        name: type === 'Email' ? 'Phishing e-mail' : 'Deepfake',
        clicks: +percent(list.reduce((t, c) => t + c.clicked, 0), delivered).toFixed(1),
        reports: +percent(list.reduce((t, c) => t + (c.reported ?? 0), 0), delivered).toFixed(1),
      }
    })

    const riskCounts = riskOrder.map((level) => ({
      level,
      count: employees.filter((e) => e.risk === level).length,
    }))

    return { monthly, byService, byType, riskCounts, total: employees.length }
  }, [data])

  if (error) return <LoadError onRetry={reload} />
  if (loading || !computed) return <PageSkeleton />

  const monthly = computed.monthly.slice(-range)
  const first = monthly[0]
  const last = monthly[monthly.length - 1]
  const clickDelta = first && last ? last.clicks - first.clicks : 0
  const reportDelta = first?.reports != null && last?.reports != null ? last.reports - first.reports : null
  const fmt = (n: number) => Math.abs(n).toFixed(1).replace('.', ',')
  /** « 12,5 % », ou « — » si la valeur n'est pas mesurée */
  const fmtPct = (n: number | null | undefined) => (n == null ? '—' : `${fmt(n)} %`)

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Pilotage"
        title="Analyses & KPI"
        description="Mesurez l’évolution des comportements face aux simulations de phishing et de deepfakes."
        actions={
          <div className="flex bg-surface border border-stone-200 rounded-lg p-1" role="group" aria-label="Période">
            {([3, 6] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                aria-pressed={range === r}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors
                  ${range === r ? 'bg-stone-900 text-stone-50' : 'text-stone-500 hover:text-stone-800'}`}
              >
                {r} derniers mois
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <KpiCard title="Taux de clic (dernier mois)" value={fmtPct(last?.clicks)} icon={MousePointerClick}
          trend={monthly.length > 1 ? `${fmt(clickDelta)} pts` : undefined}
          direction={clickDelta <= 0 ? 'down' : 'up'} positive={clickDelta <= 0}
          description={first ? `depuis ${first.month}` : 'aucune campagne envoyée'} />
        <KpiCard title="Taux de signalement" value={fmtPct(last?.reports)} icon={Flag}
          trend={reportDelta !== null && monthly.length > 1 ? `${fmt(reportDelta)} pts` : undefined}
          direction={(reportDelta ?? 0) >= 0 ? 'up' : 'down'} positive={(reportDelta ?? 0) >= 0}
          description={reportDelta === null ? 'pas encore mesuré' : `depuis ${first.month}`} />
        {isMocked('campaigns') ? (
          <KpiCard title="Délai moyen de signalement" value="14 min" icon={Timer}
            trend="-9 min" direction="down" description="vs campagne précédente" />
        ) : (
          <KpiCard title="Délai moyen de signalement" value="—" icon={Timer} description="pas encore mesuré" />
        )}
        <KpiCard title="Profils à faible risque" value={`${computed.riskCounts[2].count} / ${computed.total}`}
          icon={ShieldCheck} description="collaborateurs" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <Card
          className="xl:col-span-3"
          title="Évolution des comportements"
          description="Part des destinataires ayant cliqué vs signalé (%)"
          actions={
            <button
              onClick={() => setShowTable(!showTable)}
              className="flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900"
              aria-pressed={showTable}
            >
              {showTable ? <ChartColumn size={15} /> : <Table2 size={15} />}
              {showTable ? 'Graphique' : 'Tableau'}
            </button>
          }
        >
          {showTable ? (
            <table className="w-full text-sm">
              <thead className="text-stone-500 text-xs uppercase">
                <tr><th className="text-left py-2">Mois</th><th className="text-right">Clics</th><th className="text-right">Signalements</th></tr>
              </thead>
              <tbody>
                {monthly.map((m) => (
                  <tr key={m.month} className="border-t border-stone-100">
                    <td className="py-2.5">{m.month}</td>
                    <td className="text-right">{fmtPct(m.clicks)}</td>
                    <td className="text-right">{fmtPct(m.reports)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <ResponsiveContainer width="100%" height={290}>
              <LineChart data={monthly} margin={{ top: 10, right: 10, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
                <XAxis dataKey="month" {...axis} />
                <YAxis {...axis} tickFormatter={(v) => `${v}%`} />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: COLORS.cursor }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} formatter={legendText} />
                <Line type="monotone" dataKey="clicks" name="Clics" stroke={COLORS.clicks} strokeWidth={2}
                  dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="reports" name="Signalements" stroke={COLORS.reports} strokeWidth={2}
                  dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="xl:col-span-2" title="Répartition du risque" description="Niveau de risque des collaborateurs">
          <div className="space-y-5 mt-2">
            {computed.riskCounts.map(({ level, count }) => (
              <div key={level}>
                <div className="flex items-center justify-between mb-2">
                  <Badge tone={riskTone[level]}>{level}</Badge>
                  <span className="text-sm">
                    <strong>{count}</strong>
                    <span className="text-stone-400"> · {percent(count, computed.total).toFixed(0)} %</span>
                  </span>
                </div>
                <ProgressBar
                  value={percent(count, computed.total)}
                  color={{ 'Élevé': 'bg-brand-600', 'Modéré': 'bg-brand-300', 'Faible': 'bg-stone-400', 'Non évalué': 'bg-stone-200' }[level]}
                />
              </div>
            ))}
          </div>

          <div className="mt-7 pt-5 border-t border-stone-200 text-sm text-stone-600 flex gap-3">
            <Lightbulb size={17} strokeWidth={1.75} className="shrink-0 mt-0.5 text-stone-400" />
            <p>
              Ciblez en priorité le service <strong>{computed.byService[0].name}</strong>, qui présente le
              taux de clic le plus élevé ({fmt(computed.byService[0].clicks)} %).
            </p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <Card title="Résultats par service" description="Taux de clic et de signalement (%)">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={computed.byService} layout="vertical" margin={{ left: 10, right: 10 }} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={COLORS.grid} />
              <XAxis type="number" {...axis} tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="name" {...axis} width={80} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: COLORS.cursorFill }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} formatter={legendText} />
              <Bar dataKey="clicks" name="Clics" fill={COLORS.clicks} radius={[0, 4, 4, 0]} barSize={10} />
              <Bar dataKey="reports" name="Signalements" fill={COLORS.reports} radius={[0, 4, 4, 0]} barSize={10} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Phishing e-mail vs Deepfake" description="Comparaison des deux types de simulation (%)">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={computed.byType} margin={{ top: 10, left: -10 }} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
              <XAxis dataKey="name" {...axis} />
              <YAxis {...axis} tickFormatter={(v) => `${v}%`} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: COLORS.cursorFill }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} formatter={legendText} />
              <Bar dataKey="clicks" name="Clics" fill={COLORS.clicks} radius={[4, 4, 0, 0]} barSize={36} />
              <Bar dataKey="reports" name="Signalements" fill={COLORS.reports} radius={[4, 4, 0, 0]} barSize={36} />
            </BarChart>
          </ResponsiveContainer>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="rounded-lg border border-stone-200 p-3.5 flex gap-3 items-start">
              <TrendingDown size={18} strokeWidth={1.75} className="text-stone-400 shrink-0 mt-0.5" />
              <p className="text-xs text-stone-600">Les collaborateurs signalent de mieux en mieux les e-mails piégés.</p>
            </div>
            <div className="rounded-lg border border-stone-200 p-3.5 flex gap-3 items-start">
              <TrendingUp size={18} strokeWidth={1.75} className="text-brand-500 shrink-0 mt-0.5" />
              <p className="text-xs text-stone-600">Les deepfakes restent moins signalés : renforcer la formation dédiée.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
