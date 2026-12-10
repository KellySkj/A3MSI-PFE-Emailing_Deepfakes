import { api, mock, USE_MOCKS } from './api'
import { campaignData } from '../mocks/campaignData'
import { monthlyData, departmentData } from '../mocks/dashboardData'
import type { Campaign } from '../types/campaign'

// TODO backend : créer GET /campaigns
export async function getCampaigns(): Promise<Campaign[]> {
  if (USE_MOCKS) return mock(campaignData)
  const { data } = await api.get<Campaign[]>('/campaigns')
  return data
}

// TODO backend : créer GET /stats/monthly
export async function getMonthlyStats() {
  if (USE_MOCKS) return mock(monthlyData)
  const { data } = await api.get<typeof monthlyData>('/stats/monthly')
  return data
}

// TODO backend : créer GET /stats/departments
export async function getDepartmentStats() {
  if (USE_MOCKS) return mock(departmentData)
  const { data } = await api.get<typeof departmentData>('/stats/departments')
  return data
}
