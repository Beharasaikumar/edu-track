import { Router } from 'express'
import { getResults } from '../controllers/resultsController'
import { authenticate } from '../middleware/auth'

const router = Router()

router.get('/', authenticate, getResults)

export default router