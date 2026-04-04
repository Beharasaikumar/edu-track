import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { pool } from '../config/db'
import type { AuthRequest } from '../middleware/auth'

export const login = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body
  if (!email || !password) {
    res.status(400).json({ message: 'Email and password are required' })
    return
  }
  try {
    const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email])
    if (userResult.rows.length === 0) {
      res.status(401).json({ message: 'Invalid email or password' })
      return
    }
    const user = userResult.rows[0]
    const isValid = await bcrypt.compare(password, user.password_hash)
    if (!isValid) {
      res.status(401).json({ message: 'Invalid email or password' })
      return
    }
    if (user.role === 'admin') {
      const adminResult = await pool.query('SELECT * FROM admins WHERE user_id = $1', [user.id])
      const admin = adminResult.rows[0]
      const secret = process.env.JWT_SECRET
      if (!secret) throw new Error('JWT_SECRET not set')
      const token = jwt.sign(
        { userId: user.id, adminId: admin.id, email: user.email, role: 'admin' },
        secret,
        { expiresIn: '7d' }
      )
      res.json({
        token,
        user: {
          id: user.id,
          adminId: admin.id,
          email: user.email,
          name: admin.name,
          department: admin.department,
          designation: admin.designation,
          role: 'admin',
        },
      })
      return
    }
    const studentResult = await pool.query('SELECT * FROM students WHERE user_id = $1', [user.id])
    const student = studentResult.rows[0]
    const secret = process.env.JWT_SECRET
    if (!secret) throw new Error('JWT_SECRET not set')
    const token = jwt.sign(
      { userId: user.id, studentId: student.id, email: user.email, role: 'student' },
      secret,
      { expiresIn: '7d' }
    )
    res.json({
      token,
      user: {
        id: user.id,
        studentId: student.id,
        email: user.email,
        name: student.name,
        rollNumber: student.roll_number,
        department: student.department,
        year: student.year,
        semester: student.semester,
        role: 'student',
      },
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const logout = (_req: Request, res: Response): void => {
  res.json({ message: 'Logged out successfully' })
}

export const me = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user?.role === 'admin') {
      const result = await pool.query(
        'SELECT a.*, u.email FROM admins a JOIN users u ON a.user_id = u.id WHERE a.id = $1',
        [req.user.adminId]
      )
      const a = result.rows[0]
      res.json({
        id: a.user_id,
        adminId: a.id,
        email: a.email,
        name: a.name,
        department: a.department,
        designation: a.designation,
        role: 'admin',
      })
      return
    }
    const result = await pool.query(
      'SELECT s.*, u.email FROM students s JOIN users u ON s.user_id = u.id WHERE s.id = $1',
      [req.user?.studentId]
    )
    const s = result.rows[0]
    res.json({
      id: s.user_id,
      studentId: s.id,
      email: s.email,
      name: s.name,
      rollNumber: s.roll_number,
      department: s.department,
      year: s.year,
      semester: s.semester,
      role: 'student',
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}