import { Router } from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import {
  getAcademicYears, createAcademicYear, deleteAcademicYear, setCurrentYear,
  getExamSchedules, createExamSchedule, updateExamSchedule, deleteExamSchedule,
  getStudentExamSchedule, importExamSchedules, upload,
} from '../controllers/examController'

const router = Router()

router.use(authenticate)

router.get('/academic-years', getAcademicYears)
router.post('/academic-years', requireAdmin, createAcademicYear)
router.delete('/academic-years/:id', requireAdmin, deleteAcademicYear)
router.patch('/academic-years/:id/set-current', requireAdmin, setCurrentYear)

router.get('/schedules', getExamSchedules)
router.post('/schedules', requireAdmin, createExamSchedule)
router.put('/schedules/:id', requireAdmin, updateExamSchedule)
router.delete('/schedules/:id', requireAdmin, deleteExamSchedule)
router.get('/schedules/student/:studentId', getStudentExamSchedule)
router.post('/schedules/import', requireAdmin, upload.single('file'), importExamSchedules)

export default router