import { api, mock, isMocked } from './api'
import { reportData } from '../mocks/reportData'
import type { Report } from '../types/report'

// TODO backend : créer GET /reports
export async function getReports(): Promise<Report[]> {
  if (isMocked('reports')) return mock(reportData)
  const { data } = await api.get<Report[]>('/reports')
  return data
}
