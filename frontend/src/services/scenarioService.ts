import { api, mock } from './api'
import { mockScenario } from '../mocks/scenarioData'
import { employeeData } from '../mocks/employeeData'
import type { CampaignDetail } from '../types/campaign'
import type { GeneratedScenario, ScenarioRequest } from '../types/scenario'

/* ------------------------------------------------------------------ */
/* Génération de scénario — mode démo (assistant IA sans backend)      */
/* ------------------------------------------------------------------ */

/**
 * Renvoie un scénario d'exemple pour la démonstration de l'assistant IA
 * lorsque le backend des campagnes n'est pas branché (voir mockScenario).
 */
export async function generateScenario(req: ScenarioRequest): Promise<GeneratedScenario> {
  const recipients = employeeData.filter((e) => e.service === req.service).length
  return mock(mockScenario(req, recipients))
}

/* ------------------------------------------------------------------ */
/* Bibliothèque de scénarios réutilisables (backend)                   */
/* ------------------------------------------------------------------ */

/** Statut d'un scénario dans la bibliothèque. */
export type ScenarioStatus = 'Brouillon' | 'Validé' | 'Archivé'

/** Statut backend ↔ libellé affiché. */
const statusLabels: Record<ScenarioDTO['status'], ScenarioStatus> = {
  draft: 'Brouillon',
  validated: 'Validé',
  archived: 'Archivé',
}

/** Libellé affiché → statut backend (pour les actions). */
export const statusKeys: Record<ScenarioStatus, ScenarioDTO['status']> = {
  Brouillon: 'draft',
  Validé: 'validated',
  Archivé: 'archived',
}

export interface Scenario {
  id: number
  title: string
  theme: string
  difficulty: string
  subject: string
  html: string
  text: string
  hints: string[]
  explanation: string
  /** Service pour lequel le scénario a été conçu (information). */
  sourceService: string | null
  status: ScenarioStatus
  createdAt: string
}

interface ScenarioDTO {
  id: number
  titre: string
  theme: string | null
  difficulte: string | null
  email_subject: string | null
  email_html: string | null
  email_text: string | null
  scenario_json: string | null
  source_service_nom: string | null
  status: 'draft' | 'validated' | 'archived'
  created_at: string
}

function toScenario(dto: ScenarioDTO): Scenario {
  let scenario: { indices_suspects?: string[]; explication_pedagogique?: string } = {}
  try {
    scenario = dto.scenario_json ? JSON.parse(dto.scenario_json) : {}
  } catch {
    // scénario illisible : on affiche sans les indices
  }
  return {
    id: dto.id,
    title: dto.titre,
    theme: dto.theme ?? '',
    difficulty: dto.difficulte ?? '',
    subject: dto.email_subject ?? '',
    html: dto.email_html ?? '',
    text: dto.email_text ?? '',
    hints: scenario.indices_suspects ?? [],
    explanation: scenario.explication_pedagogique ?? '',
    sourceService: dto.source_service_nom,
    status: statusLabels[dto.status] ?? 'Brouillon',
    createdAt: dto.created_at,
  }
}

/** Adapte un scénario au format attendu par EmailPreview. */
export function scenarioToDetail(s: Scenario): CampaignDetail {
  return {
    id: s.id,
    name: s.title,
    department: s.sourceService ?? '',
    status: 'Brouillon',
    subject: s.subject,
    html: s.html,
    text: s.text,
    hints: s.hints,
    explanation: s.explanation,
    difficulty: s.difficulty,
    theme: s.theme,
  }
}

/** GET /scenarios : bibliothèque complète (filtre facultatif par statut backend). */
export async function getScenarios(status?: ScenarioDTO['status']): Promise<Scenario[]> {
  const { data } = await api.get<ScenarioDTO[]>('/scenarios', { params: status ? { status } : undefined })
  return data.map(toScenario)
}

/** POST /scenarios/from-campaign : enregistre le scénario d'une campagne. */
export async function saveScenarioFromCampaign(campaignId: number): Promise<Scenario> {
  const { data } = await api.post<ScenarioDTO>('/scenarios/from-campaign', { campaignId })
  return toScenario(data)
}

/** PATCH /scenarios/:id/status : valider / archiver / remettre en brouillon. */
export async function updateScenarioStatus(id: number, status: ScenarioStatus): Promise<Scenario> {
  const { data } = await api.patch<ScenarioDTO>(`/scenarios/${id}/status`, { status: statusKeys[status] })
  return toScenario(data)
}

/** DELETE /scenarios/:id : suppression définitive. */
export async function deleteScenario(id: number): Promise<void> {
  await api.delete(`/scenarios/${id}`)
}

/** POST /scenarios/:id/launch : crée une campagne prête à envoyer pour un service. */
export async function launchScenario(id: number, service: string): Promise<{ campaignId: number }> {
  const { data } = await api.post<{ campaign: { id: number } }>(`/scenarios/${id}/launch`, { service })
  return { campaignId: data.campaign.id }
}
