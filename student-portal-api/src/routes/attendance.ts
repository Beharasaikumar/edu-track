import { Router } from 'express'
import { getAttendance } from '../controllers/attendanceController'
import { authenticate } from '../middleware/auth'

const router = Router()

router.get('/', authenticate, getAttendance)

export default router