/** Aligné sur la table `employees` du backend (src/data/employees.py). */
export interface Employee {
  object_id: string
  prenom: string
  nom: string
  email: string
  service: string
  poste: string
  actif: boolean
}

/** « Non évalué » : aucune simulation reçue, pas encore de quoi juger. */
export type RiskLevel = 'Faible' | 'Modéré' | 'Élevé' | 'Non évalué'

/** Statistiques de vigilance calculées à partir des campagnes. */
export interface EmployeeStats extends Employee {
  /** Simulations reçues (e-mail réellement envoyé) */
  campaignsReceived: number
  /** Simulations où la personne a cliqué au moins une fois */
  clicks: number
  /** Nombre total de clics (plusieurs clics possibles par simulation) */
  totalClicks?: number
  /** null tant que le signalement n'est pas mesuré par le backend */
  reports: number | null
  /** null tant que les formations ne sont pas suivies par le backend */
  trainingsCompleted: number | null
  /** null si aucune activité (aucun envoi reçu) */
  lastActivity: string | null
  risk: RiskLevel
}

/** Réponse de GET /employees (backend). */
export interface EmployeeOverviewDTO {
  object_id: string
  prenom: string
  nom: string
  email: string
  service: string
  poste: string | null
  actif: boolean
  campaigns_received: number
  clicked_campaigns: number
  total_clicks: number
  last_activity: string | null
}
