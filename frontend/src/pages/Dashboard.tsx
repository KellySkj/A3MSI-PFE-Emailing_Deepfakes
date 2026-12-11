import { Link } from 'react-router-dom'
import {
  Mail,
  MousePointerClick,
  Flag,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  GraduationCap,
  Radio,
  Inbox,
} from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  BarChart,
  Bar,
} from 'recharts'

import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import ChartTooltip from '../components/ui/ChartTooltip'
import { legendText } from '../components/ui/legendText'
import ProgressBar from '../components/ui/ProgressBar'
import { PageSkeleton } from '../components/ui/Skeleton'
import LoadError from '../components/ui/LoadError'
import EmptyState from '../components/ui/EmptyState'
import KpiCard from '../components/dashboard/KpiCard'
import { useAsync } from '../hooks/useAsync'
import { useTheme } from '../theme/ThemeProvider'
import { getCampaigns, getDepartmentStats, getMonthlyStats } from '../services/campaignService'
import { formatDate, formatNumber, formatRate, percent } from '../lib/format'

const loadAll = () => Promise.all([getMonthlyStats(), getDepartmentStats(), getCampaigns()])

export default function Dashboard() {
  // Couleurs des graphiques selon le mode clair/sombre (palette validée daltonisme)
  const { chart: COLORS } = useTheme()
  const axis = { fontSize: 12, axisLine: false, tickLine: false, stroke: COLORS.axis } as const
  const { data, loading, error, reload } = useAsync(loadAll, { refreshMs: 30_000 })

  if (error) return <LoadError onRetry={reload} />
  if (loading || !data) return <PageSkeleton />
  const [monthlyData, departmentData, campaigns] = data

  const completed = campaigns.filter((c) => c.status === 'Envoyée')
  // Dernière campagne envoyée (la plus récente)
  const latest = [...completed].sort((a, b) => b.startDate.localeCompare(a.startDate))[0]
  const delivered = completed.reduce((t, c) => t + c.delivered, 0)
  const clicked = completed.reduce((t, c) => t + c.clicked, 0)
  // null si au moins une campagne n'a pas de mesure du signalement
  const reported = completed.some((c) => c.reported === null)
    ? null
    : completed.reduce((t, c) => t + (c.reported ?? 0), 0)

  const last = monthlyData[monthlyData.length - 1]
  const prev = monthlyData[monthlyData.length - 2]
  const fmt = (n: number) => Math.abs(n).toFixed(1).replace('.', ',')
  const clickTrend = last && prev ? `${fmt(last.clicks - prev.clicks)} pts` : undefined
  const reportTrend = last?.reports != null && prev?.reports != null
    ? `${fmt(last.reports - prev.reports)} pts` : undefined
  const noData = <EmptyState icon={Inbox} title="Aucune campagne envoyée"
    description="Les graphiques apparaîtront après le premier envoi." />

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Pilotage de la sécurité"
        title="Vue d’ensemble"
        description="Suivez la vigilance et la sensibilisation cyber de votre organisation."
        actions={monthlyData.length > 0 && (
          <span className="bg-surface border border-stone-200 px-4 py-2 rounded-lg text-sm text-stone-600">
            {monthlyData.length > 1 ? `${monthlyData[0].month} — ${last.month}` : last.month}
          </span>
        )}
      />

      {/* Bandeau dernière campagne envoyée */}
      {latest && (
        <Link
          to="/campaigns"
          className="group flex items-center gap-5 flex-wrap rounded-xl px-6 py-5 bg-surface
            border border-stone-200 hover:border-stone-300 transition-colors"
        >
          <Radio size={20} strokeWidth={1.75} className="text-brand-500" />
          <div className="flex-1 min-w-[200px]">
            <p className="text-[11px] tracking-[0.18em] uppercase text-stone-400">
              Dernière campagne · envoyée le {formatDate(latest.startDate)}
            </p>
            <p className="font-display text-lg mt-1">{latest.name}</p>
          </div>
          <div className="w-full sm:w-64">
            <div className="flex justify-between text-xs text-stone-500 mb-2">
              <span>{latest.clicked} clic(s) sur {latest.delivered}</span>
              <span>{formatRate(latest.clicked, latest.delivered)}</span>
            </div>
            <ProgressBar value={percent(latest.clicked, latest.delivered)} color="bg-brand-500" size="sm" />
          </div>
          <ArrowRight size={18} className="text-stone-300 group-hover:text-stone-700 group-hover:translate-x-1 transition-all" />
        </Link>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <KpiCard title="E-mails délivrés" value={formatNumber(delivered)} icon={Mail}
          description={`${completed.length} campagne(s) envoyée(s)`} />
        <KpiCard title="Taux de clic" value={formatRate(clicked, delivered)} icon={MousePointerClick}
          trend={clickTrend} direction="down" description={clickTrend ? 'sur le dernier mois' : 'toutes campagnes'} />
        <KpiCard title="Taux de signalement" value={formatRate(reported, delivered)} icon={Flag}
          trend={reportTrend} direction="up"
          description={reported === null ? 'pas encore mesuré' : reportTrend ? 'sur le dernier mois' : 'toutes campagnes'} />
        <KpiCard title="Campagnes" value={String(campaigns.length)} icon={ShieldCheck}
          description={`dont ${campaigns.length - completed.length} non envoyée(s)`} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        <Card className="xl:col-span-3" title="Évolution de la vigilance"
          description="Part des destinataires ayant cliqué vs signalé (%)">
          {monthlyData.length === 0 ? noData : <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: -10 }}>
              <defs>
                <linearGradient id="reportGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.reports} stopOpacity={0.08} />
                  <stop offset="100%" stopColor={COLORS.reports} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="clickGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.clicks} stopOpacity={0.06} />
                  <stop offset="100%" stopColor={COLORS.clicks} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
              <XAxis dataKey="month" {...axis} />
              <YAxis {...axis} tickFormatter={(v) => `${v}%`} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: COLORS.cursor }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} formatter={legendText} />
              <Area type="monotone" dataKey="reports" name="Signalements" stroke={COLORS.reports}
                strokeWidth={2} fill="url(#reportGradient)" activeDot={{ r: 5 }} />
              <Area type="monotone" dataKey="clicks" name="Clics" stroke={COLORS.clicks}
                strokeWidth={2} fill="url(#clickGradient)" activeDot={{ r: 5 }} />
            </AreaChart>
          </ResponsiveContainer>}
        </Card>

        <Card className="xl:col-span-2" title="Résultats par service" description="Clics et signalements (%)"
          actions={<Link to="/analytics" className="text-xs text-stone-500 hover:text-stone-900 underline-offset-4 hover:underline">Détails</Link>}>
          {departmentData.length === 0 ? noData : <ResponsiveContainer width="100%" height={300}>
            <BarChart data={departmentData} margin={{ top: 10, left: -10 }} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={COLORS.grid} />
              <XAxis dataKey="name" {...axis} fontSize={11} />
              <YAxis {...axis} fontSize={11} tickFormatter={(v) => `${v}%`} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: COLORS.cursorFill }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} formatter={legendText} />
              <Bar dataKey="clicks" name="Clics" fill={COLORS.clicks} radius={[4, 4, 0, 0]} />
              <Bar dataKey="reports" name="Signalements" fill={COLORS.reports} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>}
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <Card flush className="xl:col-span-2" title="Dernières campagnes" description="Résultats des simulations envoyées"
          actions={<Link to="/campaigns" className="text-xs text-stone-500 hover:text-stone-900 underline-offset-4 hover:underline">Tout voir</Link>}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-stone-50 text-stone-500 text-xs uppercase tracking-wide">
                <tr>
                  {['Campagne', 'Date', 'Délivrés', 'Clics', 'Signalements', 'Statut'].map((c) => (
                    <th key={c} className="px-6 py-3 font-medium whitespace-nowrap">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {completed.map((c) => (
                  <tr key={c.id} className="border-t border-stone-100 hover:bg-stone-50">
                    <td className="px-6 py-4 font-semibold">{c.name}</td>
                    <td className="px-6 py-4 text-stone-500">{formatDate(c.startDate)}</td>
                    <td className="px-6 py-4">{formatNumber(c.delivered)}</td>
                    <td className="px-6 py-4 font-medium whitespace-nowrap">{formatRate(c.clicked, c.delivered)}</td>
                    <td className="px-6 py-4 font-medium text-stone-700 whitespace-nowrap">{formatRate(c.reported, c.delivered)}</td>
                    <td className="px-6 py-4"><Badge tone="neutral">{c.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Actions rapides">
          <div className="space-y-3">
            {[
              { to: '/ai', icon: Sparkles, title: 'Générer un scénario IA', text: 'Créer une simulation ciblée' },
              { to: '/training', icon: GraduationCap, title: 'Assigner une formation', text: 'Aux profils à risque' },
              { to: '/reports', icon: Flag, title: 'Générer un rapport', text: 'Bilan pour la direction' },
            ].map(({ to, icon: Icon, title, text }) => (
              <Link key={to} to={to}
                className="group flex items-center gap-3 p-3.5 rounded-lg border border-stone-200
                  hover:border-stone-400 hover:bg-stone-50 transition-colors">
                <div className="w-10 h-10 rounded-lg border border-stone-200 text-stone-500 flex items-center justify-center shrink-0">
                  <Icon size={19} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{title}</p>
                  <p className="text-xs text-stone-500">{text}</p>
                </div>
                <ArrowRight size={16} className="text-stone-300 group-hover:text-stone-700 group-hover:translate-x-0.5 transition-all" />
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
