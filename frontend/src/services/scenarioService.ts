import { api, mock, isMocked } from './api'
import { mockScenario } from '../mocks/scenarioData'
import { employeeData } from '../mocks/employeeData'
import type { GeneratedScenario, ScenarioRequest } from '../types/scenario'

interface GenerateResponse {
  nombreDestinataires: number
  emails: { objet: string; texte: string }[]
}

/** Route existante : POST /emails/generate { service } */
export async function generateScenario(req: ScenarioRequest): Promise<GeneratedScenario> {
  if (isMocked('scenarios')) {
    const count = employeeData.filter((e) => e.service === req.service).length
    return mock(mockScenario(req, count), 1800)
  }

  const { data } = await api.post<GenerateResponse>('/emails/generate', {
    service: req.service,
  })
  const first = data.emails[0]
  return {
    objet_email: first?.objet ?? '',
    corps_email: first?.texte ?? '',
    expediteur: '',
    indices: [],
    nombreDestinataires: data.nombreDestinataires,
  }
}
