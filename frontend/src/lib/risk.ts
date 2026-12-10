import type { BadgeTone } from '../components/ui/Badge'
import type { RiskLevel } from '../types/employee'

export const riskTone: Record<RiskLevel, BadgeTone> = {
  Faible: 'neutral',
  Modéré: 'soft',
  Élevé: 'accent',
}

export const riskOrder: RiskLevel[] = ['Élevé', 'Modéré', 'Faible']
