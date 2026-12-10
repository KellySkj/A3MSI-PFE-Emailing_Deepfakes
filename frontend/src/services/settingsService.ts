import { api, mock, USE_MOCKS } from './api'
import { settingsData } from '../mocks/settingsData'
import type { AppSettings } from '../types/settings'

// TODO backend : créer GET/PUT /settings
export async function getSettings(): Promise<AppSettings> {
  if (USE_MOCKS) return mock(settingsData)
  const { data } = await api.get<AppSettings>('/settings')
  return data
}

export async function saveSettings(settings: AppSettings): Promise<AppSettings> {
  if (USE_MOCKS) return mock(settings, 600)
  const { data } = await api.put<AppSettings>('/settings', settings)
  return data
}
