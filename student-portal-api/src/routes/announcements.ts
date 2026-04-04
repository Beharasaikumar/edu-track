import { Router } from 'express'
import { getAnnouncements } from '../controllers/announcementsController'
import { authenticate } from '../middleware/auth'

const router = Router()
router.get('/', authenticate, getAnnouncements)
export default router