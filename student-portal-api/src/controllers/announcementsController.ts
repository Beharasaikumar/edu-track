import { Response } from 'express'
import { pool } from '../config/db'
import type { AuthRequest } from '../middleware/auth'

export const getAnnouncements = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const student = await pool.query('SELECT * FROM students WHERE id = $1', [req.user?.studentId])
    const { department, semester } = student.rows[0]
    const result = await pool.query(
      `SELECT a.*, c.name as course_name, c.code as course_code
       FROM announcements a
       LEFT JOIN courses c ON a.course_id = c.id
       WHERE a.department = $1 OR a.department IS NULL
       ORDER BY a.created_at DESC`,
      [department]
    )
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}