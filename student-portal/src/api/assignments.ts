import { api } from './auth'
export const assignmentsApi = {
  getAssignments: () => api.get('/assignments').then(r => r.data),
}