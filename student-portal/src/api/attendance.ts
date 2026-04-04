import { api } from './auth'

export const attendanceApi = {
  getAttendance: async () => {
    const res = await api.get('/attendance')
    return res.data
  },
}