import { Response } from 'express'
import { pool } from '../config/db'
import type { AuthRequest } from '../middleware/auth'

export const getResults = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const gradesResult = await pool.query(
      `SELECT g.semester, g.grade, c.code as course_code, c.name as course_name, c.credits
       FROM grades g
       JOIN courses c ON g.course_id = c.id
       WHERE g.student_id = $1
       ORDER BY g.semester DESC, c.code`,
      [req.user?.studentId]
    )
    const summaryResult = await pool.query(
      'SELECT * FROM semester_summary WHERE student_id = $1 ORDER BY semester DESC',
      [req.user?.studentId]
    )
    const sessionalResult = await pool.query(
      `SELECT sg.semester, sg.sessional_number, sg.marks, sg.grade, sg.month, sg.year,
              c.code as course_code, c.name as course_name, c.type, c.category
       FROM sessional_grades sg
       JOIN courses c ON sg.course_id = c.id
       WHERE sg.student_id = $1
       ORDER BY sg.semester DESC, c.code, sg.sessional_number`,
      [req.user?.studentId]
    )
    res.json({
      grades: gradesResult.rows,
      summary: summaryResult.rows,
      sessional: sessionalResult.rows,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}