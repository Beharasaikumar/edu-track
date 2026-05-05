import { api } from "./auth";

export const adminApi = {
  getDashboard: () => api.get("/admin/dashboard").then((r) => r.data),

  getStudents: () => api.get("/admin/students").then((r) => r.data),
  createStudent: (data: unknown) =>
    api.post("/admin/students", data).then((r) => r.data),
  updateStudent: (id: number, data: unknown) =>
    api.put(`/admin/students/${id}`, data).then((r) => r.data),
  deleteStudent: (id: number) =>
    api.delete(`/admin/students/${id}`).then((r) => r.data),

  getCourses: () => api.get("/admin/courses").then((r) => r.data),
  createCourse: (data: unknown) =>
    api.post("/admin/courses", data).then((r) => r.data),
  updateCourse: (id: number, data: unknown) =>
    api.put(`/admin/courses/${id}`, data).then((r) => r.data),
  deleteCourse: (id: number) =>
    api.delete(`/admin/courses/${id}`).then((r) => r.data),

  enrollStudent: (data: unknown) =>
    api.post("/admin/enrollments", data).then((r) => r.data),
  upsertAttendance: (data: unknown) =>
    api.post("/admin/attendance", data).then((r) => r.data),
  upsertGrade: (data: unknown) =>
    api.post("/admin/grades", data).then((r) => r.data),
  upsertSemesterSummary: (data: unknown) =>
    api.post("/admin/semester-summary", data).then((r) => r.data),
  upsertSessionalGrade: (data: unknown) =>
    api.post("/admin/sessional-grades", data).then((r) => r.data),

  createAnnouncement: (data: unknown) =>
    api.post("/admin/announcements", data).then((r) => r.data),
  deleteAnnouncement: (id: number) =>
    api.delete(`/admin/announcements/${id}`).then((r) => r.data),

  createAssignment: (data: unknown) =>
    api.post("/admin/assignments", data).then((r) => r.data),
  updateSubmission: (data: unknown) =>
    api.put("/admin/assignments/submission", data).then((r) => r.data),
  deleteAssignment: (id: number) =>
    api.delete(`/admin/assignments/${id}`).then((r) => r.data),

  getDepartments: () => api.get("/admin/departments").then((r) => r.data),
  createDepartment: (data: unknown) =>
    api.post("/admin/departments", data).then((r) => r.data),
  deleteDepartment: (id: number) =>
    api.delete(`/admin/departments/${id}`).then((r) => r.data),

  importStudents: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api
      .post("/admin/students/import", form, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },

  importCourses: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api
      .post("/admin/courses/import", form, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },
  importAttendance: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api
      .post("/admin/attendance/import", form, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },
  importGrades: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return api
      .post("/admin/grades/import", form, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },

  getAcademicYears: () => api.get('/exam/academic-years').then(r => r.data),
createAcademicYear: (data: unknown) => api.post('/exam/academic-years', data).then(r => r.data),
deleteAcademicYear: (id: number) => api.delete(`/exam/academic-years/${id}`).then(r => r.data),
setCurrentYear: (id: number) => api.patch(`/exam/academic-years/${id}/set-current`).then(r => r.data),
getExamSchedules: (params?: Record<string, string>) => api.get('/exam/schedules', { params }).then(r => r.data),
createExamSchedule: (data: unknown) => api.post('/exam/schedules', data).then(r => r.data),
updateExamSchedule: (id: number, data: unknown) => api.put(`/exam/schedules/${id}`, data).then(r => r.data),
deleteExamSchedule: (id: number) => api.delete(`/exam/schedules/${id}`).then(r => r.data),
importExamSchedules: (file: File) => {
  const form = new FormData()
  form.append('file', file)
  return api.post('/exam/schedules/import', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
},
};
