import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import {
  getAdminDashboard,
  getStudents, createStudent, updateStudent, deleteStudent,
  getCourses, createCourse, updateCourse, deleteCourse,
  getDepartments, createDepartment, deleteDepartment,
  upload, importStudents, importCourses,
} from '../controllers/adminController'
import {
  enrollStudent, upsertAttendance, upsertGrade, upsertSemesterSummary,
  upsertSessionalGrade, createAnnouncement, deleteAnnouncement,
  createAssignment, updateSubmissionStatus, deleteAssignment,
  importAttendance, importGrades,
} from '../controllers/adminDataController'

const router = Router()

router.use(authenticate, requireAdmin)

router.get('/dashboard', getAdminDashboard)

router.get('/students', getStudents)
router.post('/students', createStudent)
router.put('/students/:id', updateStudent)
router.delete('/students/:id', deleteStudent)
router.post('/students/import', upload.single('file'), importStudents)

router.get('/courses', getCourses)
router.post('/courses', createCourse)
router.put('/courses/:id', updateCourse)
router.delete('/courses/:id', deleteCourse)
router.post('/courses/import', upload.single('file'), importCourses)

router.get('/departments', getDepartments)
router.post('/departments', createDepartment)
router.delete('/departments/:id', deleteDepartment)

router.post('/enrollments', enrollStudent)

router.post('/attendance', upsertAttendance)
router.post('/attendance/import', upload.single('file'), importAttendance)

router.post('/grades', upsertGrade)
router.post('/grades/import', upload.single('file'), importGrades)
router.post('/semester-summary', upsertSemesterSummary)
router.post('/sessional-grades', upsertSessionalGrade)

router.post('/announcements', createAnnouncement)
router.delete('/announcements/:id', deleteAnnouncement)

router.post('/assignments', createAssignment)
router.put('/assignments/submission', updateSubmissionStatus)
router.delete('/assignments/:id', deleteAssignment)

export default router