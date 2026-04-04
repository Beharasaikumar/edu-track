import { Router } from 'express'
import { getCourses } from '../controllers/coursesController'
import { authenticate } from '../middleware/auth'

const router = Router()

router.get('/', authenticate, getCourses)

export default router