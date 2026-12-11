import { api, mock, isMocked } from './api'
import { employeeData } from '../mocks/employeeData'
import { computeRisk } from '../lib/risk'
import type { EmployeeOverviewDTO, EmployeeStats } from '../types/employee'

/** SQLite renvoie « 2026-12-11 10:20:33 » en UTC : on le convertit en ISO. */
const sqliteToIso = (value: string) => (value.includes('T') ? value : `${value.replace(' ', 'T')}Z`)

function toEmployee(dto: EmployeeOverviewDTO): EmployeeStats {
  return {
    object_id: dto.object_id,
    prenom: dto.prenom,
    nom: dto.nom,
    email: dto.email,
    service: dto.service,
    poste: dto.poste ?? '',
    actif: dto.actif,
    campaignsReceived: dto.campaigns_received,
    clicks: dto.clicked_campaigns,
    totalClicks: dto.total_clicks,
    reports: null, // pas encore mesuré côté backend
    trainingsCompleted: null, // pas encore suivi côté backend
    lastActivity: dto.last_activity ? sqliteToIso(dto.last_activity) : null,
    risk: computeRisk(dto.campaigns_received, dto.clicked_campaigns, null),
  }
}

/** GET /employees : collaborateurs de l'annuaire importé, avec leurs résultats. */
export async function getEmployees(): Promise<EmployeeStats[]> {
  if (isMocked('employees')) return mock(employeeData)
  const { data } = await api.get<EmployeeOverviewDTO[]>('/employees')
  return data.map(toEmployee)
}
