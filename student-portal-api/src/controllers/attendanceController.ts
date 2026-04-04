import { Response } from 'express'
import { pool } from '../config/db'
import type { AuthRequest } from '../middleware/auth'

export const getAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT c.code as course_code, c.name as course_name,
              a.total_classes, a.attended_classes,
              ROUND((a.attended_classes::numeric / a.total_classes) * 100, 1) as percentage,
              a.semester
       FROM attendance a
       JOIN courses c ON a.course_id = c.id
       WHERE a.student_id = $1
       ORDER BY a.semester DESC, c.code`,
      [req.user?.studentId]
    )
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}