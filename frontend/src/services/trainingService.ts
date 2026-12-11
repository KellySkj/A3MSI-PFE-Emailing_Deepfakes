import { api, mock, isMocked } from './api'
import { trainingData } from '../mocks/trainingData'
import type { TrainingModule } from '../types/training'

// TODO backend : créer GET /trainings
export async function getTrainings(): Promise<TrainingModule[]> {
  if (isMocked('training')) return mock(trainingData)
  const { data } = await api.get<TrainingModule[]>('/trainings')
  return data
}
