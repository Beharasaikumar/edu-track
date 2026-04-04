import { Response } from 'express'
import { pool } from '../config/db'
import type { AuthRequest } from '../middleware/auth'

export const getAssignments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT a.*, c.name as course_name, c.code as course_code,
              s.status, s.submitted_at
       FROM assignments a
       JOIN courses c ON a.course_id = c.id
       JOIN assignment_submissions s ON s.assignment_id = a.id
       WHERE s.student_id = $1
       ORDER BY
         CASE s.status WHEN 'Pending' THEN 1 WHEN 'Submitted' THEN 2 ELSE 3 END,
         a.last_date ASC`,
      [req.user?.studentId]
    )
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}