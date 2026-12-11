import { useState } from 'react'
import {
  FileText,
  FileSpreadsheet,
  Download,
  Plus,
  CalendarClock,
  Loader2,
  FileBarChart,
  Search,
} from 'lucide-react'

import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Badge, { type BadgeTone } from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import EmptyState from '../components/ui/EmptyState'
import { PageSkeleton } from '../components/ui/Skeleton'
import { useToast } from '../components/ui/Toast'
import { useAsync } from '../hooks/useAsync'
import { getReports } from '../services/reportService'
import { getCampaigns } from '../services/campaignService'
import { downloadCSV, formatDate } from '../lib/format'
import type { Report, ReportKind } from '../types/report'

const kindTone: Record<ReportKind, BadgeTone> = {
  Campagne: 'neutral',
  Mensuel: 'neutral',
  Service: 'neutral',
  Direction: 'neutral',
}

const kinds: ReportKind[] = ['Campagne', 'Mensuel', 'Service', 'Direction']

export default function Reports() {
  const { data, loading } = useAsync(getReports)
  const [created, setCreated] = useState<Report[]>([])
  const [kindFilter, setKindFilter] = useState<ReportKind | 'Tous'>('Tous')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [form, setForm] = useState({ kind: 'Campagne' as ReportKind, period: 'Novembre 2026', format: 'PDF' as Report['format'] })
  const notify = useToast()

  if (loading || !data) return <PageSkeleton />

  const reports = [...created, ...data].filter(
    (r) =>
      (kindFilter === 'Tous' || r.kind === kindFilter) &&
      r.title.toLowerCase().includes(search.trim().toLowerCase()),
  )

  async function download(report: Report) {
    if (report.format === 'CSV') {
      const campaigns = await getCampaigns()
      downloadCSV(`${report.title}.csv`, [
        ['Campagne', 'Type', 'Statut', 'Destinataires', 'Délivrés', 'Clics', 'Signalements'],
        ...campaigns.map((c) => [c.name, c.type, c.status, c.recipients, c.delivered, c.clicked, c.reported ?? 'non mesuré']),
      ])
    } else {
      notify('Génération PDF : disponible après connexion au backend', 'info')
    }
  }

  function generate() {
    setGenerating(true)
    // Simulation de la génération côté serveur
    setTimeout(() => {
      setCreated((c) => [
        {
          id: Date.now(),
          title: `Rapport ${form.kind.toLowerCase()} — ${form.period}`,
          kind: form.kind,
          period: form.period,
          generatedAt: new Date().toISOString().slice(0, 10),
          author: 'Administrateur',
          format: form.format,
          sizeKb: form.format === 'PDF' ? 980 : 48,
        },
        ...c,
      ])
      setGenerating(false)
      setOpen(false)
      notify('Rapport généré avec succès')
    }, 1200)
  }

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Organisation"
        title="Rapports"
        description="Générez et téléchargez les bilans de campagnes pour la direction et les équipes."
        actions={<Button onClick={() => setOpen(true)}><Plus size={17} /> Générer un rapport</Button>}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          { icon: FileBarChart, title: 'Bilan de campagne', text: 'Résultats détaillés d’une simulation' },
          { icon: CalendarClock, title: 'Synthèse mensuelle', text: 'Générée automatiquement le 1er du mois' },
          { icon: FileText, title: 'Note de direction', text: 'Indicateurs clés pour le COMEX' },
        ].map(({ icon: Icon, title, text }) => (
          <button
            key={title}
            onClick={() => setOpen(true)}
            className="text-left bg-surface border border-dashed border-stone-300 rounded-xl p-5
              hover:border-stone-400 hover:bg-surface transition-colors flex gap-4 items-center"
          >
            <div className="w-11 h-11 rounded-lg border border-stone-200 text-stone-500 flex items-center justify-center shrink-0">
              <Icon size={22} />
            </div>
            <div>
              <p className="font-semibold text-sm">{title}</p>
              <p className="text-xs text-stone-500 mt-0.5">{text}</p>
            </div>
          </button>
        ))}
      </div>

      <Card flush title="Rapports générés" description="Historique des documents disponibles"
        actions={
          <div className="flex gap-3 flex-wrap">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher…"
                aria-label="Rechercher un rapport"
                className="pl-9 pr-3 py-2 border border-stone-200 rounded-lg text-sm w-52 outline-none focus:border-stone-400" />
            </div>
            <select value={kindFilter} onChange={(e) => setKindFilter(e.target.value as ReportKind | 'Tous')}
              aria-label="Filtrer par type" className="border border-stone-200 rounded-lg px-3 py-2 text-sm bg-surface">
              <option value="Tous">Tous les types</option>
              {kinds.map((k) => <option key={k}>{k}</option>)}
            </select>
          </div>
        }
      >
        <ul className="divide-y divide-stone-100">
          {reports.map((r) => (
            <li key={r.id} className="flex items-center gap-4 px-6 py-4 hover:bg-stone-50">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0
                border border-stone-200 text-stone-500`}>
                {r.format === 'PDF' ? <FileText size={20} /> : <FileSpreadsheet size={20} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{r.title}</p>
                <p className="text-xs text-stone-400 mt-0.5">
                  {r.period} · {r.author} · {r.format} · {r.sizeKb.toLocaleString('fr-FR')} Ko
                </p>
              </div>
              <div className="hidden sm:block"><Badge tone={kindTone[r.kind]}>{r.kind}</Badge></div>
              <p className="hidden md:block text-sm text-stone-500 w-24 text-right">{formatDate(r.generatedAt)}</p>
              <button onClick={() => download(r)} aria-label={`Télécharger ${r.title}`}
                className="p-2 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900">
                <Download size={18} />
              </button>
            </li>
          ))}
        </ul>
        {reports.length === 0 && <EmptyState icon={FileText} title="Aucun rapport" description="Aucun rapport ne correspond aux filtres." />}
      </Card>

      <Modal
        open={open}
        onClose={() => !generating && setOpen(false)}
        size="md"
        eyebrow="Nouveau rapport"
        title="Générer un rapport"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={generating}>Annuler</Button>
            <Button onClick={generate} disabled={generating}>
              {generating ? <Loader2 size={16} className="animate-spin" /> : <FileBarChart size={16} />}
              {generating ? 'Génération…' : 'Générer'}
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          <div>
            <p className="text-sm font-medium mb-2">Type de rapport</p>
            <div className="grid grid-cols-2 gap-2">
              {kinds.map((k) => (
                <button key={k} onClick={() => setForm({ ...form, kind: k })} aria-pressed={form.kind === k}
                  className={`p-3 rounded-lg border text-sm text-left transition-colors
                    ${form.kind === k ? 'border-stone-900 text-stone-900' : 'border-stone-200 hover:bg-stone-50'}`}>
                  {k}
                </button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="text-sm font-medium">Période</span>
            <select value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })}
              className="mt-2 w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm bg-surface">
              {['Décembre 2026', 'Novembre 2026', 'Octobre 2026', 'S2 2026'].map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <div>
            <p className="text-sm font-medium mb-2">Format</p>
            <div className="flex gap-2">
              {(['PDF', 'CSV'] as const).map((f) => (
                <button key={f} onClick={() => setForm({ ...form, format: f })} aria-pressed={form.format === f}
                  className={`flex-1 p-3 rounded-lg border text-sm transition-colors
                    ${form.format === f ? 'border-stone-900 text-stone-900' : 'border-stone-200 hover:bg-stone-50'}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
