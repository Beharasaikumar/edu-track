import { Router } from 'express'
import { getAssignments } from '../controllers/assignmentsController'
import { authenticate } from '../middleware/auth'

const router = Router()
router.get('/', authenticate, getAssignments)
export default router