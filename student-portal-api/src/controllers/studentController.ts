import { Response } from 'express'
import { pool } from '../config/db'
import type { AuthRequest } from '../middleware/auth'

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      'SELECT s.*, u.email FROM students s JOIN users u ON s.user_id = u.id WHERE s.id = $1',
      [req.user?.studentId]
    )
    if (result.rows.length === 0) {
      res.status(404).json({ message: 'Student not found' })
      return
    }
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}