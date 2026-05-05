import { Request, Response } from 'express'
import { pool } from '../config/db'
import * as XLSX from 'xlsx'
import { upload } from './adminController'

export { upload }

export const getAcademicYears = async (_req: Request, res: Response): Promise<void> => {
  try {
    const result = await pool.query('SELECT * FROM academic_years ORDER BY year DESC')
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const createAcademicYear = async (req: Request, res: Response): Promise<void> => {
  const { year, is_current } = req.body
  try {
    if (is_current) {
      await pool.query('UPDATE academic_years SET is_current = FALSE')
    }
    const result = await pool.query(
      'INSERT INTO academic_years (year, is_current) VALUES ($1, $2) RETURNING *',
      [year, is_current ?? false]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const deleteAcademicYear = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  try {
    await pool.query('DELETE FROM academic_years WHERE id = $1', [id])
    res.json({ message: 'Deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const setCurrentYear = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  try {
    await pool.query('UPDATE academic_years SET is_current = FALSE')
    await pool.query('UPDATE academic_years SET is_current = TRUE WHERE id = $1', [id])
    res.json({ message: 'Current year updated' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const getExamSchedules = async (req: Request, res: Response): Promise<void> => {
  try {
    const { department, semester, academic_year } = req.query
    let query = `
      SELECT e.*, c.name as course_name, c.code as course_code
      FROM exam_schedules e
      LEFT JOIN courses c ON e.course_id = c.id
      WHERE 1=1
    `
    const params: unknown[] = []
    if (department) { params.push(department); query += ` AND e.department = $${params.length}` }
    if (semester) { params.push(semester); query += ` AND e.semester = $${params.length}` }
    if (academic_year) { params.push(academic_year); query += ` AND e.academic_year = $${params.length}` }
    query += ' ORDER BY e.exam_date ASC, e.start_time ASC'
    const result = await pool.query(query, params)
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const createExamSchedule = async (req: Request, res: Response): Promise<void> => {
  const {
    exam_name, exam_type, course_id, department, semester,
    academic_year, batch, section, exam_date, start_time, end_time, venue, notes
  } = req.body
  try {
    const result = await pool.query(
      `INSERT INTO exam_schedules
       (exam_name, exam_type, course_id, department, semester, academic_year, batch, section, exam_date, start_time, end_time, venue, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
      [exam_name, exam_type, course_id || null, department, semester, academic_year, batch || null, section || null, exam_date, start_time, end_time, venue || null, notes || null]
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const updateExamSchedule = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  const {
    exam_name, exam_type, course_id, department, semester,
    academic_year, batch, section, exam_date, start_time, end_time, venue, notes
  } = req.body
  try {
    const result = await pool.query(
      `UPDATE exam_schedules SET
       exam_name=$1, exam_type=$2, course_id=$3, department=$4, semester=$5,
       academic_year=$6, batch=$7, section=$8, exam_date=$9, start_time=$10,
       end_time=$11, venue=$12, notes=$13
       WHERE id=$14 RETURNING *`,
      [exam_name, exam_type, course_id || null, department, semester, academic_year, batch || null, section || null, exam_date, start_time, end_time, venue || null, notes || null, id]
    )
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const deleteExamSchedule = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params
  try {
    await pool.query('DELETE FROM exam_schedules WHERE id = $1', [id])
    res.json({ message: 'Deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const getStudentExamSchedule = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentId } = req.params
    const studentRes = await pool.query(
      'SELECT department, semester, batch, section FROM students WHERE id = $1',
      [studentId]
    )
    if (studentRes.rows.length === 0) {
      res.status(404).json({ message: 'Student not found' })
      return
    }
    const { department, semester, batch, section } = studentRes.rows[0]
    const result = await pool.query(
      `SELECT e.*, c.name as course_name, c.code as course_code
       FROM exam_schedules e
       LEFT JOIN courses c ON e.course_id = c.id
       WHERE e.department = $1
         AND e.semester = $2
         AND (e.batch IS NULL OR e.batch = $3)
         AND (e.section IS NULL OR e.section = $4)
       ORDER BY e.exam_date ASC, e.start_time ASC`,
      [department, semester, batch, section]
    )
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const importExamSchedules = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) { res.status(400).json({ message: 'No file uploaded' }); return }
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' })
    const results = { created: 0, failed: 0, errors: [] as string[] }

    for (const row of rows) {
      const exam_name = String(row['exam_name *'] ?? row['exam_name'] ?? '').trim()
      const exam_type = String(row['exam_type *'] ?? row['exam_type'] ?? '').trim()
      const course_code = String(row['course_code'] ?? '').trim()
      const department = String(row['department *'] ?? row['department'] ?? '').trim()
      const semester = Number(row['semester *'] ?? row['semester'] ?? 0)
      const academic_year = String(row['academic_year *'] ?? row['academic_year'] ?? '').trim()
      const batch = String(row['batch'] ?? '').trim() || null
      const section = String(row['section'] ?? '').trim() || null
      const exam_date = String(row['exam_date *'] ?? row['exam_date'] ?? '').trim()
      const start_time = String(row['start_time *'] ?? row['start_time'] ?? '').trim()
      const end_time = String(row['end_time *'] ?? row['end_time'] ?? '').trim()
      const venue = String(row['venue'] ?? '').trim() || null
      const notes = String(row['notes'] ?? '').trim() || null

      if (!exam_name || !exam_type || !department || !semester || !academic_year || !exam_date || !start_time || !end_time) {
        results.failed++
        results.errors.push(`Skipped — missing required fields for: ${exam_name || 'unknown'}`)
        continue
      }

      try {
        let course_id = null
        if (course_code) {
          const courseRes = await pool.query('SELECT id FROM courses WHERE code = $1', [course_code])
          if (courseRes.rows.length > 0) course_id = courseRes.rows[0].id
        }
        await pool.query(
          `INSERT INTO exam_schedules
           (exam_name, exam_type, course_id, department, semester, academic_year, batch, section, exam_date, start_time, end_time, venue, notes)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
          [exam_name, exam_type, course_id, department, semester, academic_year, batch, section, exam_date, start_time, end_time, venue, notes]
        )
        results.created++
      } catch {
        results.failed++
        results.errors.push(`Failed: ${exam_name} / ${exam_date}`)
      }
    }
    res.json(results)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to process file' })
  }
}