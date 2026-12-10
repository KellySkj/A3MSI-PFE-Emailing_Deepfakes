import type { EmployeeStats, RiskLevel } from '../types/employee'

// [prenom, nom, service, poste, campagnes, clics, signalements, formations, dernière activité]
const rows: [string, string, string, string, number, number, number, number, string][] = [
  ['Camille', 'Martin', 'Finance', 'Contrôleuse de gestion', 5, 2, 1, 1, '2026-12-08'],
  ['Lucas', 'Bernard', 'Finance', 'Comptable', 5, 3, 0, 0, '2026-12-02'],
  ['Inès', 'Dubois', 'Finance', 'Directrice financière', 5, 0, 4, 3, '2026-12-09'],
  ['Hugo', 'Thomas', 'Finance', 'Trésorier', 4, 1, 2, 2, '2026-12-05'],
  ['Léa', 'Robert', 'Commercial', 'Commerciale grands comptes', 5, 1, 3, 2, '2026-12-07'],
  ['Nathan', 'Richard', 'Commercial', 'Business developer', 5, 2, 1, 1, '2026-11-29'],
  ['Chloé', 'Petit', 'Commercial', 'Responsable commerciale', 4, 0, 3, 3, '2026-12-06'],
  ['Mathis', 'Durand', 'Commercial', 'Chargé de clientèle', 5, 3, 1, 0, '2026-11-20'],
  ['Manon', 'Leroy', 'RH', 'Responsable RH', 5, 0, 5, 4, '2026-12-09'],
  ['Théo', 'Moreau', 'RH', 'Chargé de recrutement', 5, 1, 3, 2, '2026-12-04'],
  ['Sarah', 'Simon', 'RH', 'Gestionnaire paie', 4, 1, 2, 1, '2026-12-01'],
  ['Louis', 'Laurent', 'IT', 'Administrateur systèmes', 5, 0, 5, 4, '2026-12-10'],
  ['Emma', 'Lefebvre', 'IT', 'Développeuse', 5, 0, 4, 3, '2026-12-08'],
  ['Adam', 'Michel', 'IT', 'Technicien support', 5, 1, 4, 3, '2026-12-03'],
  ['Jade', 'Garcia', 'Direction', 'Directrice générale', 3, 1, 1, 1, '2026-11-27'],
  ['Gabriel', 'David', 'Direction', 'Assistant de direction', 5, 2, 2, 1, '2026-12-05'],
  ['Zoé', 'Bertrand', 'Juridique', 'Juriste', 4, 0, 3, 2, '2026-12-07'],
  ['Raphaël', 'Roux', 'Juridique', 'Responsable conformité', 4, 0, 4, 4, '2026-12-09'],
  ['Alice', 'Vincent', 'Commercial', 'Assistante commerciale', 5, 2, 0, 0, '2026-11-18'],
  ['Arthur', 'Fournier', 'Finance', 'Analyste financier', 5, 1, 2, 1, '2026-12-06'],
]

function computeRisk(campaigns: number, clicks: number, reports: number): RiskLevel {
  const clickRate = clicks / campaigns
  const reportRate = reports / campaigns
  if (clickRate >= 0.4 || (clickRate > 0 && reportRate < 0.2)) return 'Élevé'
  if (clickRate > 0 || reportRate < 0.5) return 'Modéré'
  return 'Faible'
}

const slug = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export const employeeData: EmployeeStats[] = rows.map(
  ([prenom, nom, service, poste, campaignsReceived, clicks, reports, trainingsCompleted, lastActivity], i) => ({
    object_id: `ad-${String(i + 1).padStart(4, '0')}`,
    prenom,
    nom,
    email: `${slug(prenom)}.${slug(nom)}@entreprise-demo.fr`,
    service,
    poste,
    actif: true,
    campaignsReceived,
    clicks,
    reports,
    trainingsCompleted,
    lastActivity,
    risk: computeRisk(campaignsReceived, clicks, reports),
  }),
)
