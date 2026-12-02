export type CampaignStatus =
  | 'Terminée'
  | 'En cours'
  | 'Planifiée'

export interface Campaign {
  id: number
  name: string
  type: 'Email' | 'Deepfake'
  department: string
  startDate: string
  endDate: string
  status: CampaignStatus
  recipients: number
  delivered: number
  clicked: number
  reported: number
}