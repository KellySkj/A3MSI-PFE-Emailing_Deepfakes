import {
  Mail,
  MousePointerClick,
  Flag,
  ShieldCheck,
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

import KpiCard from '../components/dashboard/KpiCard'

import {
  monthlyData,
  departmentData,
  campaigns,
} from '../mocks/dashboardData'

export default function Dashboard() {
  const totalRecipients = campaigns.reduce(
    (total, campaign) => total + campaign.recipients,
    0
  )

  const clickRate = campaigns.reduce(
    (total, c) => total + c.recipients * c.clickRate,
    0
  ) / totalRecipients

  const reportRate = campaigns.reduce(
    (total, c) => total + c.recipients * c.reportRate,
    0
  ) / totalRecipients

  return (
    <div className="space-y-7">

      {/* Introduction */}
      <div className="flex justify-between items-center
        gap-4 flex-wrap">

        <div>
          <p className="text-sm text-blue-600 font-medium">
            PILOTAGE DE LA SÉCURITÉ
          </p>

          <h1 className="text-3xl font-bold mt-1">
            Vue d’ensemble
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Suivez la vigilance et la sensibilisation
            cyber de votre organisation.
          </p>
        </div>

        <span className="bg-white border border-slate-200
          px-4 py-2 rounded-lg text-sm text-slate-600">
          Juin — Novembre 2026
        </span>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-2
        xl:grid-cols-4 gap-5">

        <KpiCard
          title="E-mails délivrés"
          value={totalRecipients.toLocaleString('fr-FR')}
          icon={Mail}
          description="3 campagnes terminées"
        />

        <KpiCard
          title="Taux de clic"
          value={`${clickRate.toFixed(1)} %`}
          icon={MousePointerClick}
          trend="4,4 points"
          direction="down"
          description="Dernière campagne"
        />

        <KpiCard
          title="Taux de signalement"
          value={`${reportRate.toFixed(1)} %`}
          icon={Flag}
          trend="6,9 points"
          direction="up"
          description="Dernière campagne"
        />

        <KpiCard
          title="Campagnes terminées"
          value={String(campaigns.length)}
          icon={ShieldCheck}
          description="Historique disponible"
        />
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">

        <section className="xl:col-span-3 bg-white
          border border-slate-200 rounded-2xl p-6 shadow-sm">

          <h2 className="font-semibold text-lg">
            Évolution de la vigilance
          </h2>

          <p className="text-sm text-slate-500 mt-1 mb-6">
            Comparaison des clics et des signalements
          </p>

          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyData}>

              <defs>
                <linearGradient id="reportGradient"
                  x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981"
                    stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#10b981"
                    stopOpacity={0} />
                </linearGradient>

                <linearGradient id="clickGradient"
                  x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb"
                    stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#2563eb"
                    stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />

              <XAxis dataKey="month" fontSize={12}
                axisLine={false} tickLine={false} />

              <YAxis fontSize={12}
                tickFormatter={(value) => `${value}%`}
                axisLine={false} tickLine={false} />

              <Tooltip />
              <Legend />

              <Area
                type="monotone"
                dataKey="reports"
                name="Signalements (%)"
                stroke="#10b981"
                strokeWidth={3}
                fill="url(#reportGradient)"
              />

              <Area
                type="monotone"
                dataKey="clicks"
                name="Clics (%)"
                stroke="#2563eb"
                strokeWidth={3}
                fill="url(#clickGradient)"
              />

            </AreaChart>
          </ResponsiveContainer>
        </section>

        <section className="xl:col-span-2 bg-white
          border border-slate-200 rounded-2xl p-6 shadow-sm">

          <h2 className="font-semibold text-lg">
            Résultats par service
          </h2>

          <p className="text-sm text-slate-500 mt-1 mb-6">
            Comparaison des comportements
          </p>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={departmentData}>

              <CartesianGrid strokeDasharray="3 3"
                vertical={false} stroke="#e2e8f0" />

              <XAxis dataKey="name" fontSize={11}
                axisLine={false} tickLine={false} />

              <YAxis fontSize={11}
                tickFormatter={(value) => `${value}%`}
                axisLine={false} tickLine={false} />

              <Tooltip />
              <Legend />

              <Bar dataKey="clicks" name="Clics (%)"
                fill="#2563eb" radius={[4, 4, 0, 0]} />

              <Bar dataKey="reports" name="Signalements (%)"
                fill="#10b981" radius={[4, 4, 0, 0]} />

            </BarChart>
          </ResponsiveContainer>
        </section>
      </div>

      {/* Historique */}
      <section className="bg-white border border-slate-200
        rounded-2xl shadow-sm overflow-hidden">

        <div className="p-6 border-b border-slate-100">
          <h2 className="text-lg font-semibold">
            Dernières campagnes
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Résultats des simulations de sensibilisation
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">

            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {[
                  'Campagne',
                  'Date',
                  'Destinataires',
                  'Taux de clic',
                  'Signalements',
                  'Statut',
                ].map((column) => (
                  <th key={column}
                    className="px-6 py-4 font-medium whitespace-nowrap">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {campaigns.map((campaign) => (
                <tr key={campaign.id}
                  className="border-t border-slate-100
                    hover:bg-slate-50 transition-colors">

                  <td className="px-6 py-5 font-semibold">
                    {campaign.name}
                  </td>

                  <td className="px-6 py-5 text-slate-500">
                    {campaign.date}
                  </td>

                  <td className="px-6 py-5">
                    {campaign.recipients}
                  </td>

                  <td className="px-6 py-5 font-medium text-blue-600">
                    {campaign.clickRate} %
                  </td>

                  <td className="px-6 py-5 font-medium text-emerald-600">
                    {campaign.reportRate} %
                  </td>

                  <td className="px-6 py-5">
                    <span className="bg-emerald-50
                      text-emerald-700 px-3 py-1.5
                      rounded-full text-xs font-medium">
                      {campaign.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-xs text-slate-400">
        CyberAware — Prototype PFE · Données fictives
      </p>

    </div>
  )
}