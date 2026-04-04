import { api } from './auth'

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard').then(r => r.data),

  getStudents: () => api.get('/admin/students').then(r => r.data),
  createStudent: (data: unknown) => api.post('/admin/students', data).then(r => r.data),
  updateStudent: (id: number, data: unknown) => api.put(`/admin/students/${id}`, data).then(r => r.data),
  deleteStudent: (id: number) => api.delete(`/admin/students/${id}`).then(r => r.data),

  getCourses: () => api.get('/admin/courses').then(r => r.data),
  createCourse: (data: unknown) => api.post('/admin/courses', data).then(r => r.data),
  updateCourse: (id: number, data: unknown) => api.put(`/admin/courses/${id}`, data).then(r => r.data),
  deleteCourse: (id: number) => api.delete(`/admin/courses/${id}`).then(r => r.data),

  enrollStudent: (data: unknown) => api.post('/admin/enrollments', data).then(r => r.data),
  upsertAttendance: (data: unknown) => api.post('/admin/attendance', data).then(r => r.data),
  upsertGrade: (data: unknown) => api.post('/admin/grades', data).then(r => r.data),
  upsertSemesterSummary: (data: unknown) => api.post('/admin/semester-summary', data).then(r => r.data),
  upsertSessionalGrade: (data: unknown) => api.post('/admin/sessional-grades', data).then(r => r.data),

  createAnnouncement: (data: unknown) => api.post('/admin/announcements', data).then(r => r.data),
  deleteAnnouncement: (id: number) => api.delete(`/admin/announcements/${id}`).then(r => r.data),

  createAssignment: (data: unknown) => api.post('/admin/assignments', data).then(r => r.data),
  updateSubmission: (data: unknown) => api.put('/admin/assignments/submission', data).then(r => r.data),
  deleteAssignment: (id: number) => api.delete(`/admin/assignments/${id}`).then(r => r.data),
}