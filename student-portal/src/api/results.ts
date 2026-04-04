import { api } from './auth'

export const resultsApi = {
  getResults: async () => {
    const res = await api.get('/results')
    return res.data
  },
}