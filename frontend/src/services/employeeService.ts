import { api, mock, USE_MOCKS } from './api'
import { employeeData } from '../mocks/employeeData'
import type { EmployeeStats } from '../types/employee'

// TODO backend : créer GET /employees (à partir de get_employees_by_service + stats)
export async function getEmployees(): Promise<EmployeeStats[]> {
  if (USE_MOCKS) return mock(employeeData)
  const { data } = await api.get<EmployeeStats[]>('/employees')
  return data
}
