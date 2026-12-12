/**
 * Niveaux de difficulté et thématiques proposés dans l'assistant IA.
 * Les clés reprennent EXACTEMENT celles du backend (src/gemini/scenario_options.py) :
 * elles sont envoyées telles quelles à l'API de génération.
 */

export interface ScenarioOption {
  key: string
  label: string
  /** Courte description affichée sous le sélecteur. */
  hint: string
}

export const DIFFICULTY_LEVELS: ScenarioOption[] = [
  { key: 'debutant', label: 'Débutant', hint: 'Signaux d’alerte visibles, pour un premier exercice.' },
  { key: 'intermediaire', label: 'Intermédiaire', hint: 'Plausible, avec des indices discrets mais repérables.' },
  { key: 'avance', label: 'Avancé', hint: 'Réaliste et subtil, crédible dès la première lecture.' },
]

export const DEFAULT_DIFFICULTY = 'avance'

export const THEMES: ScenarioOption[] = [
  { key: 'auto', label: 'Adapté au service', hint: 'Gemini choisit le prétexte selon le contexte du service.' },
  { key: 'facture', label: 'Facture / fournisseur', hint: 'Facture, bon de commande ou échange fournisseur.' },
  { key: 'rh_paie', label: 'RH / paie', hint: 'Bulletin de paie, note RH, mise à jour de dossier.' },
  { key: 'securite_it', label: 'Sécurité informatique', hint: 'Support IT, vérification d’accès, note de sécurité.' },
  { key: 'livraison', label: 'Livraison / colis', hint: 'Suivi ou confirmation d’un colis professionnel.' },
  { key: 'interne', label: 'Note interne / direction', hint: 'Note de service ou document de la direction.' },
]

export const DEFAULT_THEME = 'auto'

/** Libellé lisible d'une clé de difficulté. */
export function difficultyLabel(key?: string): string {
  return DIFFICULTY_LEVELS.find((d) => d.key === key)?.label ?? ''
}

/** Libellé lisible d'une clé de thème. */
export function themeLabel(key?: string): string {
  return THEMES.find((t) => t.key === key)?.label ?? ''
}
