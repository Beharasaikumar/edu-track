import { Response } from 'express'
import { pool } from '../config/db'
import type { AuthRequest } from '../middleware/auth'

export const getCourses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT c.*, g.internal_marks, g.external_marks, g.total_marks, g.grade, g.grade_points
       FROM courses c
       JOIN enrollments e ON c.id = e.course_id
       LEFT JOIN grades g ON g.course_id = c.id AND g.student_id = $1
       WHERE e.student_id = $1 AND e.semester = (SELECT semester FROM students WHERE id = $1)`,
      [req.user?.studentId]
    )
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}