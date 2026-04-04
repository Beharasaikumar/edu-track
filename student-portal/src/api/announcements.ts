import { api } from './auth'
export const announcementsApi = {
  getAnnouncements: () => api.get('/announcements').then(r => r.data),
}