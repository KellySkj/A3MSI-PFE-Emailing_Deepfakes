export type Difficulty = 'Facile' | 'Intermédiaire' | 'Avancée' | 'Très avancée'

/** Paramètres envoyés à POST /emails/generate */
export interface ScenarioRequest {
  service: string
  difficulte: Difficulty
  objectif: string
  canal: 'Email' | 'Deepfake audio' | 'Deepfake vidéo'
}

/** Forme renvoyée par Gemini (voir src/gemini/geminiClient.js). */
export interface GeneratedScenario {
  objet_email: string
  corps_email: string
  expediteur: string
  indices: string[]
  nombreDestinataires: number
}
