import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import {
  getStudents, createStudent, updateStudent, deleteStudent,
  getCourses, createCourse, updateCourse, deleteCourse,
  enrollStudent, upsertAttendance, upsertGrade, upsertSemesterSummary,
  upsertSessionalGrade, createAnnouncement, deleteAnnouncement,
  createAssignment, updateSubmissionStatus, deleteAssignment,
  getAdminDashboard,
} from '../controllers/adminController'

const router = Router()

router.use(authenticate, requireAdmin)

router.get('/dashboard', getAdminDashboard)

router.get('/students', getStudents)
router.post('/students', createStudent)
router.put('/students/:id', updateStudent)
router.delete('/students/:id', deleteStudent)

router.get('/courses', getCourses)
router.post('/courses', createCourse)
router.put('/courses/:id', updateCourse)
router.delete('/courses/:id', deleteCourse)

router.post('/enrollments', enrollStudent)
router.post('/attendance', upsertAttendance)
router.post('/grades', upsertGrade)
router.post('/semester-summary', upsertSemesterSummary)
router.post('/sessional-grades', upsertSessionalGrade)

router.post('/announcements', createAnnouncement)
router.delete('/announcements/:id', deleteAnnouncement)

router.post('/assignments', createAssignment)
router.put('/assignments/submission', updateSubmissionStatus)
router.delete('/assignments/:id', deleteAssignment)

export default router