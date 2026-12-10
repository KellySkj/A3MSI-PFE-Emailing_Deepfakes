export type ReportKind = 'Campagne' | 'Mensuel' | 'Service' | 'Direction'

export interface Report {
  id: number
  title: string
  kind: ReportKind
  period: string
  generatedAt: string
  author: string
  format: 'PDF' | 'CSV'
  sizeKb: number
}
