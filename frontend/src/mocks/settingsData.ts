import type { AppSettings } from '../types/settings'

export const settingsData: AppSettings = {
  organisation: {
    nom: 'Entreprise Démo',
    domaine: 'entreprise-demo.fr',
    contactSecurite: 'securite@entreprise-demo.fr',
  },
  envoi: {
    modeTest: true,
    emailTest: 'test@entreprise-demo.fr',
    expediteur: 'no-reply@entreprise-demo.fr',
    limiteParHeure: 200,
  },
  campagnes: {
    dureeParDefautJours: 7,
    pageAtterrissage: true,
    formationAutomatique: true,
  },
  ia: {
    modele: 'gemini-2.5-flash',
    difficulteParDefaut: 'Très avancée',
    validationManuelle: true,
  },
}
