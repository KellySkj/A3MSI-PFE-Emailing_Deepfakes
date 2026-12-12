/** Statuts affichés, alignés sur le cycle de vie du backend (draft → ready → sending → sent/failed). */
export type CampaignStatus =
  | 'Brouillon'
  | 'Prête'
  | 'Programmée'
  | 'Envoi en cours'
  | 'Envoyée'
  | 'Échec'

export interface Campaign {
  id: number
  name: string
  type: 'Email' | 'Deepfake'
  department: string
  /** Date d'envoi, ou de création si la campagne n'est pas encore partie */
  startDate: string
  /** Fin de la période de mesure (absente pour les campagnes réelles pour l'instant) */
  endDate: string | null
  status: CampaignStatus
  /** Date d'envoi programmée (ISO), ou null si non programmée */
  scheduledAt: string | null
  recipients: number
  delivered: number
  /** Nombre de personnes ayant cliqué au moins une fois */
  clicked: number
  /** Nombre total de clics (une personne peut cliquer plusieurs fois) */
  totalClicks?: number
  /** null tant que le signalement n'est pas mesuré par le backend */
  reported: number | null
}

/** Réponse de GET /campaigns/overview (backend). */
export interface CampaignOverviewDTO {
  id: number
  titre: string
  service: string
  status: 'draft' | 'ready' | 'sending' | 'sent' | 'failed'
  created_at: string
  scheduled_at: string | null
  sent_at: string | null
  total_recipients: number
  sent_count: number
  unique_clicks: number
  total_clicks: number
}

/** Contenu complet d'une campagne (aperçu du mail avant envoi). */
export interface CampaignDetail {
  id: number
  name: string
  department: string
  status: CampaignStatus
  subject: string
  html: string
  text: string
  /** Indices et explication générés par Gemini (affichés après un clic) */
  hints: string[]
  explanation: string
  /** Niveau de difficulté choisi (libellé), ex. « Avancé » */
  difficulty: string
  /** Thématique choisie (libellé), ex. « Facture / fournisseur » */
  theme: string
}

/** Bilan renvoyé par POST /campaigns/:id/send */
export interface SendResult {
  status: CampaignStatus
  sent: number
  failed: number
  total: number
  testEmail: string | null
}

/** Service ciblable, renvoyé par GET /services */
export interface TargetService {
  name: string
  employees: number
  /** false : Gemini n'a aucune description du service, le scénario sera générique */
  hasContext: boolean
}
