import { api, mock, isMocked } from './api'
import { campaignData } from '../mocks/campaignData'
import { monthlyData, departmentData } from '../mocks/dashboardData'
import type {
  Campaign,
  CampaignDetail,
  CampaignOverviewDTO,
  CampaignStatus,
  SendResult,
  TargetService,
} from '../types/campaign'

/** Taux (en %) par mois ; reports vaut null tant que le signalement n'est pas mesuré. */
export interface MonthlyStat {
  month: string
  clicks: number
  reports: number | null
}

/** Taux (en %) par service. */
export interface DepartmentStat {
  name: string
  clicks: number
  reports: number | null
}

const statusLabels: Record<CampaignOverviewDTO['status'], CampaignStatus> = {
  draft: 'Brouillon',
  ready: 'Prête',
  sending: 'Envoi en cours',
  sent: 'Envoyée',
  failed: 'Échec',
}

/** SQLite renvoie « 2026-12-11 10:20:33 » en UTC : on le convertit en ISO. */
function sqliteToIso(value: string) {
  return value.includes('T') ? value : `${value.replace(' ', 'T')}Z`
}

function toCampaign(dto: CampaignOverviewDTO): Campaign {
  const scheduledAt = dto.scheduled_at ? sqliteToIso(dto.scheduled_at) : null
  // Une campagne prête avec une échéance future est affichée « Programmée »
  const scheduledPending =
    dto.status === 'ready' && scheduledAt !== null && new Date(scheduledAt) > new Date()
  return {
    id: dto.id,
    name: dto.titre,
    type: 'Email',
    department: dto.service,
    startDate: sqliteToIso(dto.sent_at ?? dto.created_at),
    endDate: null,
    status: scheduledPending ? 'Programmée' : statusLabels[dto.status] ?? 'Brouillon',
    scheduledAt,
    recipients: dto.total_recipients,
    delivered: dto.sent_count,
    clicked: dto.unique_clicks,
    totalClicks: dto.total_clicks,
    reported: null, // pas encore mesuré côté backend
  }
}

/** GET /campaigns/overview : campagnes avec envois et clics. */
export async function getCampaigns(): Promise<Campaign[]> {
  if (isMocked('campaigns')) return mock(campaignData)
  const { data } = await api.get<CampaignOverviewDTO[]>('/campaigns/overview')
  return data.map(toCampaign)
}

const round1 = (n: number) => Math.round(n * 10) / 10

/** Regroupe les campagnes envoyées et calcule les taux de clic et de signalement. */
function rates(list: Campaign[]) {
  const delivered = list.reduce((t, c) => t + c.delivered, 0)
  const clicked = list.reduce((t, c) => t + c.clicked, 0)
  const measured = list.every((c) => c.reported !== null)
  const reported = list.reduce((t, c) => t + (c.reported ?? 0), 0)
  return {
    clicks: delivered ? round1((clicked / delivered) * 100) : 0,
    reports: measured && delivered ? round1((reported / delivered) * 100) : null,
  }
}

function groupBy<K>(list: Campaign[], key: (c: Campaign) => K) {
  const groups = new Map<K, Campaign[]>()
  for (const c of list) groups.set(key(c), [...(groups.get(key(c)) ?? []), c])
  return groups
}

/** Évolution mensuelle : calculée à partir des campagnes envoyées. */
export async function getMonthlyStats(): Promise<MonthlyStat[]> {
  if (isMocked('campaigns')) return mock(monthlyData)

  const sent = (await getCampaigns()).filter((c) => c.delivered > 0)
  const byMonth = groupBy(sent, (c) => c.startDate.slice(0, 7)) // « 2026-12 »

  return [...byMonth.keys()].sort().map((key) => {
    const label = new Date(`${key}-01T00:00:00`).toLocaleDateString('fr-FR', { month: 'short' })
    return { month: label.charAt(0).toUpperCase() + label.slice(1), ...rates(byMonth.get(key)!) }
  })
}

/** Résultats par service : calculés à partir des campagnes envoyées. */
export async function getDepartmentStats(): Promise<DepartmentStat[]> {
  if (isMocked('campaigns')) return mock(departmentData)

  const sent = (await getCampaigns()).filter((c) => c.delivered > 0)
  const byService = groupBy(sent, (c) => c.department)

  return [...byService.entries()]
    .map(([name, list]) => ({ name, ...rates(list) }))
    .sort((a, b) => b.clicks - a.clicks)
}

/* ------------------------------------------------------------------ */
/* Génération et envoi (backend uniquement)                            */
/* ------------------------------------------------------------------ */

interface CampaignRowDTO {
  id: number
  titre: string
  service_nom_snapshot: string
  status: CampaignOverviewDTO['status']
  email_subject: string | null
  email_html: string | null
  email_text: string | null
  scenario_json: string | null
}

function toDetail(row: CampaignRowDTO): CampaignDetail {
  let scenario: {
    indices_suspects?: string[]
    explication_pedagogique?: string
    difficulte?: string
    theme?: string
  } = {}
  try {
    scenario = row.scenario_json ? JSON.parse(row.scenario_json) : {}
  } catch {
    // scénario illisible : on affiche le mail sans les indices
  }
  return {
    id: row.id,
    name: row.titre,
    department: row.service_nom_snapshot,
    status: statusLabels[row.status] ?? 'Brouillon',
    subject: row.email_subject ?? '',
    html: row.email_html ?? '',
    text: row.email_text ?? '',
    hints: scenario.indices_suspects ?? [],
    explanation: scenario.explication_pedagogique ?? '',
    difficulty: scenario.difficulte ?? '',
    theme: scenario.theme ?? '',
  }
}

/** GET /services : services ciblables. */
export async function getServices(): Promise<TargetService[]> {
  const { data } = await api.get<{ nom: string; nombre_employes: number; contexte_renseigne: boolean }[]>('/services')
  return data.map((s) => ({ name: s.nom, employees: s.nombre_employes, hasContext: s.contexte_renseigne }))
}

/** GET /campaigns/:id : contenu du mail pour l'aperçu. */
export async function getCampaignDetail(id: number): Promise<CampaignDetail> {
  const { data } = await api.get<CampaignRowDTO>(`/campaigns/${id}`)
  return toDetail(data)
}

/**
 * POST /campaigns/generate : Gemini rédige le scénario, le backend crée
 * la campagne (statut « Prête ») et ses destinataires. Peut prendre ~20 s.
 */
export async function generateCampaign(
  service: string,
  options: { difficulty?: string; theme?: string } = {},
): Promise<{ campaign: CampaignDetail; recipients: number; firstName: string | null }> {
  const { data } = await api.post<{ campaign: CampaignRowDTO; recipients: { prenom?: string }[] }>(
    '/campaigns/generate',
    { service, difficulty: options.difficulty, theme: options.theme },
    { timeout: 120_000 },
  )
  return {
    campaign: toDetail(data.campaign),
    recipients: data.recipients.length,
    firstName: data.recipients[0]?.prenom ?? null,
  }
}

/** POST /campaigns/:id/send : envoie le mail à chaque destinataire. */
export async function sendCampaign(id: number): Promise<SendResult> {
  const { data } = await api.post<{
    status: CampaignOverviewDTO['status']
    sent_count: number
    failed_count: number
    total_recipients: number
    test_email?: string
  }>(`/campaigns/${id}/send`, {}, { timeout: 300_000 })
  return {
    status: statusLabels[data.status] ?? 'Échec',
    sent: data.sent_count,
    failed: data.failed_count,
    total: data.total_recipients,
    testEmail: data.test_email ?? null,
  }
}

/**
 * PATCH /campaigns/:id/schedule : programme l'envoi (ISO 8601) ou l'annule (null).
 */
export async function scheduleCampaign(id: number, scheduledAt: string | null): Promise<void> {
  await api.patch(`/campaigns/${id}/schedule`, { scheduled_at: scheduledAt })
}

/** Message d'erreur lisible à partir d'une réponse du backend. */
export function backendError(e: unknown, fallback: string): string {
  const res = (e as { response?: { data?: { error?: string; detail?: string; details?: string } } }).response
  const details = res?.data?.details ?? ''
  if (details.includes('503')) return 'Gemini est temporairement saturé. Réessayez dans quelques minutes.'
  return res?.data?.error ?? res?.data?.detail ?? fallback
}
