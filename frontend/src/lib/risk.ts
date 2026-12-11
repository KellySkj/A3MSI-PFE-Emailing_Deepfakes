import type { BadgeTone } from '../components/ui/Badge'
import type { RiskLevel } from '../types/employee'

export const riskTone: Record<RiskLevel, BadgeTone> = {
  'Élevé': 'accent',
  'Modéré': 'soft',
  'Faible': 'neutral',
  'Non évalué': 'neutral',
}

/** Ordre d'affichage : du plus au moins prioritaire. */
export const riskOrder: RiskLevel[] = ['Élevé', 'Modéré', 'Faible', 'Non évalué']

/**
 * Niveau de risque d'un collaborateur.
 * - aucune simulation reçue → « Non évalué »
 * - signalement non mesuré (null) → jugé sur le seul taux de clic
 * - sinon → taux de clic et taux de signalement
 */
export function computeRisk(campaigns: number, clicks: number, reports: number | null): RiskLevel {
  if (campaigns === 0) return 'Non évalué'
  const clickRate = clicks / campaigns

  if (reports === null) {
    if (clickRate >= 0.4) return 'Élevé'
    if (clickRate > 0) return 'Modéré'
    return 'Faible'
  }

  const reportRate = reports / campaigns
  if (clickRate >= 0.4 || (clickRate > 0 && reportRate < 0.2)) return 'Élevé'
  if (clickRate > 0 || reportRate < 0.5) return 'Modéré'
  return 'Faible'
}
