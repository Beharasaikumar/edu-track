import { api } from './auth'
export const resultsApi = {
  getResults: () => api.get('/results').then(r => r.data),
}

export const examApi = {
  getMySchedule: (studentId: number) => api.get(`/exam/schedules/student/${studentId}`).then(r => r.data),
}