import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { pool } from '../config/db'
import multer from 'multer'
import * as XLSX from 'xlsx'

// Configure multer with file size limit (10MB)
export const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
})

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

export const getDepartments = async (_req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query('SELECT * FROM departments ORDER BY name')
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const createDepartment = async (req: Request, res: Response): Promise<void> => {
  const { name } = req.body
  try {
    const result = await pool.query(
      'INSERT INTO departments (name) VALUES ($1) RETURNING *',
      [name]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const deleteDepartment = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  try {
    await pool.query('DELETE FROM departments WHERE id = $1', [id])
    res.json({ message: 'Deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const importStudents = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) { res.status(400).json({ message: 'No file uploaded' }); return }
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' })
    const results = { created: 0, failed: 0, errors: [] as string[] }

    for (const row of rows) {
      const name = String(row['name *'] ?? row['name'] ?? '').trim()
      const email = String(row['email *'] ?? row['email'] ?? '').trim()
      const password = String(row['password *'] ?? row['password'] ?? '').trim()
      const roll_number = String(row['roll_number *'] ?? row['roll_number'] ?? '').trim()
      const department = String(row['department *'] ?? row['department'] ?? '').trim()
      const program = String(row['program *'] ?? row['program'] ?? '').trim()
      const year = Number(row['year *'] ?? row['year'] ?? 0)
      const semester = Number(row['semester *'] ?? row['semester'] ?? 0)

      if (!name || !email || !password || !roll_number || !department || !year || !semester) {
        results.failed++
        results.errors.push(`Skipped — missing required fields for: ${name || email || roll_number || 'unknown'}`)
        continue
      }
      try {
        const hash = await bcrypt.hash(password, 10)
        const userResult = await pool.query(
          'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id',
          [email, hash, 'student']
        )
        const userId = userResult.rows[0].id
        await pool.query(
          `INSERT INTO students (user_id, roll_number, name, department, year, semester, program, batch, section, faculty_advisor, date_of_birth, gender, blood_group, mobile, address)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
          [
            userId, roll_number, name, department, year, semester,
            program || null,
            String(row['batch'] ?? '').trim() || null,
            String(row['section'] ?? '').trim() || null,
            String(row['faculty_advisor'] ?? '').trim() || null,
            String(row['date_of_birth'] ?? '').trim() || null,
            String(row['gender'] ?? '').trim() || null,
            String(row['blood_group'] ?? '').trim() || null,
            String(row['mobile'] ?? '').trim() || null,
            String(row['address'] ?? '').trim() || null,
          ]
        )
        results.created++
      } catch {
        results.failed++
        results.errors.push(`Failed: ${name} (${email}) — duplicate email or roll number`)
      }
    }
    res.json(results)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to process file' })
  }
}

export const importCourses = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) { res.status(400).json({ message: 'No file uploaded' }); return }
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' })
    const results = { created: 0, failed: 0, errors: [] as string[] }

    for (const row of rows) {
      const code = String(row['code *'] ?? row['code'] ?? '').trim()
      const name = String(row['name *'] ?? row['name'] ?? '').trim()
      const credits = Number(row['credits *'] ?? row['credits'] ?? 0)
      const faculty = String(row['faculty *'] ?? row['faculty'] ?? '').trim()
      const semester = Number(row['semester *'] ?? row['semester'] ?? 0)
      const department = String(row['department *'] ?? row['department'] ?? '').trim()
      const type = String(row['type'] ?? 'T').trim() || 'T'
      const category = String(row['category'] ?? 'FC').trim() || 'FC'

      if (!code || !name || !credits || !faculty || !semester || !department) {
        results.failed++
        results.errors.push(`Skipped — missing required fields for: ${code || name || 'unknown'}`)
        continue
      }
      try {
        await pool.query(
          `INSERT INTO courses (code, name, credits, faculty, semester, department, type, category)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
           ON CONFLICT (code) DO UPDATE SET name=$2, credits=$3, faculty=$4, semester=$5, department=$6, type=$7, category=$8`,
          [code, name, credits, faculty, semester, department, type, category]
        )
        results.created++
      } catch {
        results.failed++
        results.errors.push(`Failed: ${code}`)
      }
    }
    res.json(results)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to process file' })
  }
}