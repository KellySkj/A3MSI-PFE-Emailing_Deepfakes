export interface AppSettings {
  organisation: {
    nom: string
    domaine: string
    contactSecurite: string
  }
  envoi: {
    modeTest: boolean
    emailTest: string
    expediteur: string
    limiteParHeure: number
  }
  campagnes: {
    dureeParDefautJours: number
    pageAtterrissage: boolean
    formationAutomatique: boolean
  }
  ia: {
    modele: string
    difficulteParDefaut: string
    validationManuelle: boolean
  }
}
