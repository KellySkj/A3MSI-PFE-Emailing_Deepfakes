import type { GeneratedScenario, ScenarioRequest } from '../types/scenario'

/** Exemples de scénarios renvoyés en mode démo, en attendant POST /emails/generate. */
export function mockScenario(req: ScenarioRequest, recipients: number): GeneratedScenario {
  const byService: Record<string, Omit<GeneratedScenario, 'nombreDestinataires'>> = {
    Finance: {
      expediteur: 'Direction Financière <dir.finance@entreprlse-demo.fr>',
      objet_email: 'URGENT – Validation du virement fournisseur avant 16h',
      corps_email:
        'Bonjour {{PRENOM}},\n\nSuite à notre échange de ce matin, je vous remercie de bien vouloir valider le virement en attente pour notre nouveau fournisseur. Les coordonnées bancaires ont été mises à jour, vous les trouverez via le lien sécurisé ci-dessous.\n\nCe dossier est confidentiel, merci de ne pas en parler avant la clôture.\n\n→ Accéder au dossier sécurisé\n\nCordialement,\nLa Direction Financière',
      indices: [
        'Domaine expéditeur falsifié (« entreprlse » au lieu de « entreprise »)',
        'Urgence artificielle avec une échéance courte',
        'Demande de confidentialité inhabituelle',
        'Changement de coordonnées bancaires',
      ],
    },
    RH: {
      expediteur: 'Service Paie <paie@rh-entreprise-demo.com>',
      objet_email: 'Mise à jour obligatoire de vos informations de paie',
      corps_email:
        'Bonjour {{PRENOM}},\n\nDans le cadre de la migration de notre outil de paie, chaque collaborateur doit confirmer ses informations bancaires avant le 15 du mois. Sans action de votre part, le versement de votre salaire pourrait être retardé.\n\n→ Confirmer mes informations\n\nLe service Paie',
      indices: [
        'Domaine externe imitant le domaine interne',
        'Menace sur le versement du salaire',
        'Lien vers un formulaire de saisie de données sensibles',
      ],
    },
  }

  const fallback = {
    expediteur: 'Support IT <support@entreprise-demo-it.com>',
    objet_email: 'Votre session Microsoft 365 expire aujourd’hui',
    corps_email:
      'Bonjour {{PRENOM}},\n\nNous avons détecté une connexion inhabituelle sur votre compte. Pour éviter la suspension de votre accès, merci de revalider votre identité dans les 24 heures.\n\n→ Revalider mon compte\n\nL’équipe Support IT',
    indices: [
      'Domaine expéditeur externe',
      'Menace de suspension du compte',
      'Lien de connexion hors du portail habituel',
    ],
  }

  return { ...(byService[req.service] ?? fallback), nombreDestinataires: recipients }
}
