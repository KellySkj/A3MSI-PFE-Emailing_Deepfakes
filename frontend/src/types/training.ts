export type TrainingFormat = 'Vidéo' | 'Quiz' | 'Module interactif' | 'Fiche réflexe'

export interface TrainingModule {
  id: number
  title: string
  description: string
  format: TrainingFormat
  durationMin: number
  topic: 'Phishing' | 'Deepfake' | 'Mots de passe' | 'Ingénierie sociale'
  assigned: number
  completed: number
  averageScore: number
  mandatory: boolean
}
