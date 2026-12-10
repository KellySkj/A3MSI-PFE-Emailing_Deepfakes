import { api, mock, USE_MOCKS } from './api'
import { trainingData } from '../mocks/trainingData'
import type { TrainingModule } from '../types/training'

// TODO backend : créer GET /trainings
export async function getTrainings(): Promise<TrainingModule[]> {
  if (USE_MOCKS) return mock(trainingData)
  const { data } = await api.get<TrainingModule[]>('/trainings')
  return data
}
