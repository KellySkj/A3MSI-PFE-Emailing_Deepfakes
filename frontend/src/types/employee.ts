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

export type RiskLevel = 'Faible' | 'Modéré' | 'Élevé'

/** Statistiques de vigilance calculées à partir des campagnes (à fournir par le backend). */
export interface EmployeeStats extends Employee {
  campaignsReceived: number
  clicks: number
  reports: number
  trainingsCompleted: number
  lastActivity: string
  risk: RiskLevel
}
