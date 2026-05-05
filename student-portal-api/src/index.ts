import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { errorHandler } from './middleware/errorHandler'
import authRoutes from './routes/auth'
import studentRoutes from './routes/student'
import coursesRoutes from './routes/courses'
import attendanceRoutes from './routes/attendance'
import resultsRoutes from './routes/results'
import announcementsRoutes from './routes/announcements'
import assignmentsRoutes from './routes/assignments'
import adminRoutes from './routes/admin'
import examRoutes from './routes/exam'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/student', studentRoutes)
app.use('/api/courses', coursesRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/results', resultsRoutes)
app.use('/api/announcements', announcementsRoutes)
app.use('/api/assignments', assignmentsRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/exam', examRoutes)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})