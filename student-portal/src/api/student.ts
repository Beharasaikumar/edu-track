import { api } from './auth'

export const studentApi = {
  getProfile: async () => {
    const res = await api.get('/student/profile')
    return res.data
  },
}