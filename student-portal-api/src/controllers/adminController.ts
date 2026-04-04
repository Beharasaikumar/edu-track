import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { pool } from '../config/db'
import type { AuthRequest } from '../middleware/auth'

export const getStudents = async (_req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      'SELECT s.*, u.email FROM students s JOIN users u ON s.user_id = u.id ORDER BY s.name'
    )
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const createStudent = async (req: Request, res: Response): Promise<void> => {
  const {
    email, password, roll_number, name, department, year, semester,
    date_of_birth, gender, blood_group, mobile, address, program, batch, section, faculty_advisor
  } = req.body
  try {
    const hash = await bcrypt.hash(password, 10)
    const userResult = await pool.query(
      'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id',
      [email, hash, 'student']
    )
    const userId = userResult.rows[0].id
    const studentResult = await pool.query(
      `INSERT INTO students 
       (user_id, roll_number, name, department, year, semester, date_of_birth, gender, blood_group, mobile, address, program, batch, section, faculty_advisor)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
      [userId, roll_number, name, department, year, semester, date_of_birth, gender, blood_group, mobile, address, program, batch, section, faculty_advisor]
    )
    res.status(201).json(studentResult.rows[0])
  } catch (err: unknown) {
    console.error(err)
    if (err instanceof Error && err.message.includes('unique')) {
      res.status(409).json({ message: 'Email or roll number already exists' })
      return
    }
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const updateStudent = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const { name, department, year, semester, date_of_birth, gender, blood_group, mobile, address, program, batch, section, faculty_advisor } = req.body
  try {
    const result = await pool.query(
      `UPDATE students SET name=$1, department=$2, year=$3, semester=$4, date_of_birth=$5,
       gender=$6, blood_group=$7, mobile=$8, address=$9, program=$10, batch=$11, section=$12, faculty_advisor=$13
       WHERE id=$14 RETURNING *`,
      [name, department, year, semester, date_of_birth, gender, blood_group, mobile, address, program, batch, section, faculty_advisor, id]
    )
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const deleteStudent = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  try {
    const student = await pool.query('SELECT user_id FROM students WHERE id = $1', [id])
    if (student.rows.length === 0) {
      res.status(404).json({ message: 'Student not found' })
      return
    }
    await pool.query('DELETE FROM users WHERE id = $1', [student.rows[0].user_id])
    res.json({ message: 'Student deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const getCourses = async (_req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query('SELECT * FROM courses ORDER BY semester, code')
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const createCourse = async (req: Request, res: Response): Promise<void> => {
  const { code, name, credits, faculty, semester, department, type, category } = req.body
  try {
    const result = await pool.query(
      'INSERT INTO courses (code, name, credits, faculty, semester, department, type, category) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',
      [code, name, credits, faculty, semester, department, type, category]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const updateCourse = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const { name, credits, faculty, semester, department, type, category } = req.body
  try {
    const result = await pool.query(
      'UPDATE courses SET name=$1, credits=$2, faculty=$3, semester=$4, department=$5, type=$6, category=$7 WHERE id=$8 RETURNING *',
      [name, credits, faculty, semester, department, type, category, id]
    )
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const deleteCourse = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  try {
    await pool.query('DELETE FROM courses WHERE id = $1', [id])
    res.json({ message: 'Course deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const enrollStudent = async (req: Request, res: Response): Promise<void> => {
  const { student_id, course_id, semester } = req.body
  try {
    await pool.query(
      'INSERT INTO enrollments (student_id, course_id, semester) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING',
      [student_id, course_id, semester]
    )
    res.status(201).json({ message: 'Enrolled successfully' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const upsertAttendance = async (req: Request, res: Response): Promise<void> => {
  const { student_id, course_id, semester, total_classes, attended_classes } = req.body
  try {
    const result = await pool.query(
      `INSERT INTO attendance (student_id, course_id, semester, total_classes, attended_classes)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (student_id, course_id, semester)
       DO UPDATE SET total_classes=$4, attended_classes=$5 RETURNING *`,
      [student_id, course_id, semester, total_classes, attended_classes]
    )
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const upsertGrade = async (req: Request, res: Response): Promise<void> => {
  const { student_id, course_id, semester, grade } = req.body
  try {
    const result = await pool.query(
      `INSERT INTO grades (student_id, course_id, semester, grade)
       VALUES ($1,$2,$3,$4)
       ON CONFLICT (student_id, course_id, semester)
       DO UPDATE SET grade=$4 RETURNING *`,
      [student_id, course_id, semester, grade]
    )
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const upsertSemesterSummary = async (req: Request, res: Response): Promise<void> => {
  const { student_id, semester, sgpa, cgpa, total_credits } = req.body
  try {
    const result = await pool.query(
      `INSERT INTO semester_summary (student_id, semester, sgpa, cgpa, total_credits)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (student_id, semester)
       DO UPDATE SET sgpa=$3, cgpa=$4, total_credits=$5 RETURNING *`,
      [student_id, semester, sgpa, cgpa, total_credits]
    )
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const upsertSessionalGrade = async (req: Request, res: Response): Promise<void> => {
  const { student_id, course_id, semester, sessional_number, marks, grade, month, year } = req.body
  try {
    const result = await pool.query(
      `INSERT INTO sessional_grades (student_id, course_id, semester, sessional_number, marks, grade, month, year)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (student_id, course_id, semester, sessional_number)
       DO UPDATE SET marks=$5, grade=$6, month=$7, year=$8 RETURNING *`,
      [student_id, course_id, semester, sessional_number, marks, grade, month, year]
    )
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const createAnnouncement = async (req: AuthRequest, res: Response): Promise<void> => {
  const { title, content, course_id, department } = req.body
  try {
    const result = await pool.query(
      'INSERT INTO announcements (admin_id, title, content, course_id, department) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [req.user?.adminId, title, content, course_id || null, department || null]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const deleteAnnouncement = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  try {
    await pool.query('DELETE FROM announcements WHERE id = $1', [id])
    res.json({ message: 'Deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const createAssignment = async (req: AuthRequest, res: Response): Promise<void> => {
  const { course_id, title, type, last_date, semester, department } = req.body
  try {
    const result = await pool.query(
      'INSERT INTO assignments (admin_id, course_id, title, type, last_date, semester, department) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
      [req.user?.adminId, course_id, title, type, last_date, semester, department || null]
    )
    const assignment = result.rows[0]
    const students = await pool.query(
      'SELECT id FROM students WHERE department = $1 AND semester = $2',
      [department, semester]
    )
    for (const student of students.rows) {
      await pool.query(
        'INSERT INTO assignment_submissions (assignment_id, student_id, status) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING',
        [assignment.id, student.id, 'Pending']
      )
    }
    res.status(201).json(assignment)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const updateSubmissionStatus = async (req: Request, res: Response): Promise<void> => {
  const { assignment_id, student_id, status } = req.body
  try {
    const result = await pool.query(
      `UPDATE assignment_submissions SET status=$1, submitted_at=CASE WHEN $1='Submitted' THEN NOW() ELSE submitted_at END
       WHERE assignment_id=$2 AND student_id=$3 RETURNING *`,
      [status, assignment_id, student_id]
    )
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const deleteAssignment = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  try {
    await pool.query('DELETE FROM assignments WHERE id = $1', [id])
    res.json({ message: 'Deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const getAdminDashboard = async (_req: Request, res: Response): Promise<void> => {
  try {
    const students = await pool.query('SELECT COUNT(*) FROM students')
    const courses = await pool.query('SELECT COUNT(*) FROM courses')
    const announcements = await pool.query('SELECT COUNT(*) FROM announcements')
    const assignments = await pool.query('SELECT COUNT(*) FROM assignments')
    const recentStudents = await pool.query(
      'SELECT name, roll_number, department, semester FROM students ORDER BY created_at DESC LIMIT 5'
    )
    const recentAnnouncements = await pool.query(
      'SELECT title, created_at FROM announcements ORDER BY created_at DESC LIMIT 5'
    )
    res.json({
      counts: {
        students: Number(students.rows[0].count),
        courses: Number(courses.rows[0].count),
        announcements: Number(announcements.rows[0].count),
        assignments: Number(assignments.rows[0].count),
      },
      recentStudents: recentStudents.rows,
      recentAnnouncements: recentAnnouncements.rows,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}