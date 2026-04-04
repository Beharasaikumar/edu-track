import { api } from './auth'

export const coursesApi = {
  getCourses: async () => {
    const res = await api.get('/courses')
    return res.data
  },
}