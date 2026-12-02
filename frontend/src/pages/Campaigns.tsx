import { useState } from 'react'

import {
  Search,
  Mail,
  CheckCircle2,
  Clock,
  CalendarDays,
  Eye,
  X,
  Download,
} from 'lucide-react'

import { campaignData } from '../mocks/campaignData'
import type { Campaign } from '../types/campaign'
import KpiCard from '../components/dashboard/KpiCard'

function calculateRate(value: number, total: number) {
  return total > 0
    ? `${((value / total) * 100).toFixed(1)} %`
    : '—'
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('fr-FR')
}

const statusStyles = {
  'Terminée': 'bg-emerald-50 text-emerald-700',
  'En cours': 'bg-blue-50 text-blue-700',
  'Planifiée': 'bg-amber-50 text-amber-700',
}

export default function Campaigns() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('Toutes')
  const [selected, setSelected] = useState<Campaign | null>(null)

  const filteredCampaigns = campaignData.filter((campaign) => {
    const matchesSearch = campaign.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesStatus =
      status === 'Toutes' || campaign.status === status

    return matchesSearch && matchesStatus
  })

  const completed = campaignData.filter(
    c => c.status === 'Terminée'
  ).length

  const active = campaignData.filter(
    c => c.status === 'En cours'
  ).length

  const planned = campaignData.filter(
    c => c.status === 'Planifiée'
  ).length

  function exportCSV() {
    const rows = [
      ['Campagne', 'Type', 'Statut', 'Destinataires',
       'Délivrés', 'Clics', 'Signalements'],
      ...filteredCampaigns.map(c => [
        c.name,
        c.type,
        c.status,
        c.recipients,
        c.delivered,
        c.clicked,
        c.reported,
      ]),
    ]

    const csv = rows.map(row =>
      row.map(value => {
        let text = String(value)

        if (/^[=+\-@\t\r\n]/.test(text)) {
          text = "'" + text
        }

        return `"${text.replace(/"/g, '""')}"`
      }).join(';')
    ).join('\n')

    const blob = new Blob(['\uFEFF', csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'rapport-campagnes.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-7">

      {/* En-tête */}
      <div className="flex items-center justify-between
        flex-wrap gap-4">

        <div>
          <p className="text-sm font-medium text-blue-600">
            GESTION DES SIMULATIONS
          </p>

          <h1 className="text-3xl font-bold mt-1">
            Campagnes
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            Consultez et analysez vos campagnes
            de sensibilisation cyber.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="flex items-center gap-2
            bg-blue-600 hover:bg-blue-700
            text-white px-4 py-3 rounded-xl text-sm"
        >
          <Download size={18} />
          Exporter les résultats
        </button>
      </div>

      {/* Indicateurs */}
      <div className="grid grid-cols-1 sm:grid-cols-2
        xl:grid-cols-4 gap-5">

        <KpiCard
          title="Total des campagnes"
          value={String(campaignData.length)}
          icon={Mail}
          description="Toutes les campagnes"
        />

        <KpiCard
          title="Terminées"
          value={String(completed)}
          icon={CheckCircle2}
          description="Résultats disponibles"
        />

        <KpiCard
          title="En cours"
          value={String(active)}
          icon={Clock}
          description="Simulations actives"
        />

        <KpiCard
          title="Planifiées"
          value={String(planned)}
          icon={CalendarDays}
          description="Prochaines campagnes"
        />
      </div>

      {/* Tableau */}
      <section className="bg-white border
        border-slate-200 rounded-2xl shadow-sm">

        <div className="p-6 flex items-center
          justify-between gap-4 flex-wrap">

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3
                text-slate-400"
            />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Rechercher une campagne..."
              aria-label="Rechercher une campagne"
              className="pl-10 pr-4 py-2.5
                border border-slate-200 rounded-xl
                text-sm w-full sm:w-72
                outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={status}
            onChange={e => setStatus(e.target.value)}
            aria-label="Filtrer par statut"
            className="border border-slate-200
              rounded-xl px-4 py-2.5 text-sm bg-white"
          >
            <option>Toutes</option>
            <option>Terminée</option>
            <option>En cours</option>
            <option>Planifiée</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">

            <thead className="bg-slate-50 text-slate-500">
              <tr>
                {[
                  'Campagne',
                  'Type',
                  'Date',
                  'Destinataires',
                  'Taux de clic',
                  'Signalements',
                  'Statut',
                  'Actions',
                ].map(column => (
                  <th
                    key={column}
                    className="px-5 py-4 font-medium
                      whitespace-nowrap"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredCampaigns.map(campaign => (
                <tr
                  key={campaign.id}
                  className="border-t border-slate-100
                    hover:bg-slate-50"
                >
                  <td className="px-5 py-5">
                    <p className="font-semibold">
                      {campaign.name}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {campaign.department}
                    </p>
                  </td>

                  <td className="px-5 py-5">
                    {campaign.type}
                  </td>

                  <td className="px-5 py-5 whitespace-nowrap">
                    {formatDate(campaign.startDate)}
                  </td>

                  <td className="px-5 py-5">
                    {campaign.recipients}
                  </td>

                  <td className="px-5 py-5
                    font-medium text-blue-600">
                    {calculateRate(
                      campaign.clicked,
                      campaign.delivered
                    )}
                  </td>

                  <td className="px-5 py-5
                    font-medium text-emerald-600">
                    {calculateRate(
                      campaign.reported,
                      campaign.delivered
                    )}
                  </td>

                  <td className="px-5 py-5">
                    <span className={`px-3 py-1.5
                      rounded-full text-xs whitespace-nowrap
                      ${statusStyles[campaign.status]}`}>
                      {campaign.status}
                    </span>
                  </td>

                  <td className="px-5 py-5">
                    <button
                      onClick={() => setSelected(campaign)}
                      className="p-2 rounded-lg
                        text-slate-500 hover:bg-blue-50
                        hover:text-blue-600"
                      title="Consulter les résultats"
                      aria-label={`Consulter ${campaign.name}`}
                    >
                      <Eye size={19} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredCampaigns.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="text-center py-12
                      text-slate-500"
                  >
                    Aucune campagne trouvée.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-5 border-t border-slate-100
          text-sm text-slate-500">
          {filteredCampaigns.length} campagne(s) affichée(s)
        </div>
      </section>

      {/* Détails de la campagne */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/50
          flex items-center justify-center p-5">

          <section
            role="dialog"
            aria-modal="true"
            aria-label="Détails de la campagne"
            className="bg-white rounded-2xl w-full
              max-w-2xl shadow-xl p-7
              max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between
              items-start gap-4 mb-6">

              <div>
                <p className="text-sm text-blue-600">
                  RAPPORT DE CAMPAGNE
                </p>

                <h2 className="text-2xl font-bold mt-2">
                  {selected.name}
                </h2>

                <p className="text-sm text-slate-500 mt-2">
                  {formatDate(selected.startDate)}
                  {' — '}
                  {formatDate(selected.endDate)}
                </p>
              </div>

              <button
                onClick={() => setSelected(null)}
                aria-label="Fermer"
                className="p-2 rounded-lg hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                ['Destinataires', selected.recipients],
                ['Messages délivrés', selected.delivered],
                ['Clics uniques', selected.clicked],
                ['Signalements', selected.reported],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="bg-slate-50 rounded-xl p-5"
                >
                  <p className="text-sm text-slate-500">
                    {label}
                  </p>

                  <p className="text-2xl font-bold mt-2">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 space-y-5">
              {[
                {
                  label: 'Taux de délivrance',
                  value: selected.delivered,
                  total: selected.recipients,
                  color: 'bg-blue-500',
                },
                {
                  label: 'Taux de clic',
                  value: selected.clicked,
                  total: selected.delivered,
                  color: 'bg-amber-500',
                },
                {
                  label: 'Taux de signalement',
                  value: selected.reported,
                  total: selected.delivered,
                  color: 'bg-emerald-500',
                },
              ].map(item => (
                <div key={item.label}>
                  <div className="flex justify-between
                    text-sm mb-2">
                    <span>{item.label}</span>
                    <strong>
                      {calculateRate(item.value, item.total)}
                    </strong>
                  </div>

                  <div className="h-3 bg-slate-100
                    rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full
                        ${item.color}`}
                      style={{
                        width: `${
                          item.total > 0
                            ? Math.min(100,
                                item.value / item.total * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7 flex justify-end">
              <button
                onClick={() => setSelected(null)}
                className="bg-slate-900 text-white
                  rounded-xl px-5 py-2.5 text-sm"
              >
                Fermer le rapport
              </button>
            </div>
          </section>
        </div>
      )}

      <p className="text-xs text-slate-400">
        CyberAware — Données de démonstration
      </p>
    </div>
  )
}