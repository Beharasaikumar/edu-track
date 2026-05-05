import { Request, Response } from 'express'
import { pool } from '../config/db'
import type { AuthRequest } from '../middleware/auth'
import { upload } from './adminController'
import * as XLSX from 'xlsx'

export { upload }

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

export const importAttendance = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) { res.status(400).json({ message: 'No file uploaded' }); return }
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' })
    const results = { updated: 0, failed: 0, errors: [] as string[] }

    for (const row of rows) {
      const roll = String(row['roll_number *'] ?? row['roll_number'] ?? '').trim()
      const code = String(row['course_code *'] ?? row['course_code'] ?? '').trim()
      const semester = Number(row['semester *'] ?? row['semester'] ?? 0)
      const total = Number(row['total_classes *'] ?? row['total_classes'] ?? 0)
      const attended = Number(row['attended_classes *'] ?? row['attended_classes'] ?? 0)

      if (!roll || !code || !semester || !total) {
        results.failed++
        results.errors.push(`Skipped — missing fields for roll: ${roll || 'unknown'}`)
        continue
      }
      try {
        const studentRes = await pool.query('SELECT id FROM students WHERE roll_number = $1', [roll])
        const courseRes = await pool.query('SELECT id FROM courses WHERE code = $1', [code])
        if (studentRes.rows.length === 0 || courseRes.rows.length === 0) {
          results.failed++
          results.errors.push(`Not found — roll: ${roll}, course: ${code}`)
          continue
        }
        await pool.query(
          `INSERT INTO attendance (student_id, course_id, semester, total_classes, attended_classes)
           VALUES ($1,$2,$3,$4,$5)
           ON CONFLICT (student_id, course_id, semester)
           DO UPDATE SET total_classes=$4, attended_classes=$5`,
          [studentRes.rows[0].id, courseRes.rows[0].id, semester, total, attended]
        )
        results.updated++
      } catch {
        results.failed++
        results.errors.push(`Failed: ${roll} / ${code}`)
      }
    }
    res.json(results)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to process file' })
  }
}

export const importGrades = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) { res.status(400).json({ message: 'No file uploaded' }); return }
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' })
    const results = { updated: 0, failed: 0, errors: [] as string[] }

    const gradeSheet = workbook.Sheets[workbook.SheetNames[0]]
    const gradeRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(gradeSheet, { defval: '' })

    for (const row of gradeRows) {
      const roll = String(row['roll_number *'] ?? row['roll_number'] ?? '').trim()
      const code = String(row['course_code *'] ?? row['course_code'] ?? '').trim()
      const semester = Number(row['semester *'] ?? row['semester'] ?? 0)
      const grade = String(row['grade *'] ?? row['grade'] ?? '').trim()

      if (!roll || !code || !semester || !grade) {
        results.failed++
        results.errors.push(`Skipped — missing fields for roll: ${roll || 'unknown'}`)
        continue
      }
      try {
        const studentRes = await pool.query('SELECT id FROM students WHERE roll_number = $1', [roll])
        const courseRes = await pool.query('SELECT id FROM courses WHERE code = $1', [code])
        if (studentRes.rows.length === 0 || courseRes.rows.length === 0) {
          results.failed++
          results.errors.push(`Not found — roll: ${roll}, course: ${code}`)
          continue
        }
        await pool.query(
          `INSERT INTO grades (student_id, course_id, semester, grade)
           VALUES ($1,$2,$3,$4)
           ON CONFLICT (student_id, course_id, semester)
           DO UPDATE SET grade=$4`,
          [studentRes.rows[0].id, courseRes.rows[0].id, semester, grade]
        )
        results.updated++
      } catch {
        results.failed++
        results.errors.push(`Failed: ${roll} / ${code}`)
      }
    }

    if (workbook.SheetNames.length > 1) {
      const summarySheet = workbook.Sheets[workbook.SheetNames[1]]
      const summaryRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(summarySheet, { defval: '' })
      for (const row of summaryRows) {
        const roll = String(row['roll_number *'] ?? row['roll_number'] ?? '').trim()
        const semester = Number(row['semester *'] ?? row['semester'] ?? 0)
        const sgpa = Number(row['sgpa *'] ?? row['sgpa'] ?? 0)
        const cgpa = Number(row['cgpa *'] ?? row['cgpa'] ?? 0)
        const credits = Number(row['total_credits *'] ?? row['total_credits'] ?? 0)
        if (!roll || !semester) continue
        try {
          const studentRes = await pool.query('SELECT id FROM students WHERE roll_number = $1', [roll])
          if (studentRes.rows.length === 0) continue
          await pool.query(
            `INSERT INTO semester_summary (student_id, semester, sgpa, cgpa, total_credits)
             VALUES ($1,$2,$3,$4,$5)
             ON CONFLICT (student_id, semester)
             DO UPDATE SET sgpa=$3, cgpa=$4, total_credits=$5`,
            [studentRes.rows[0].id, semester, sgpa, cgpa, credits]
          )
          results.updated++
        } catch {
          results.errors.push(`Summary failed: ${roll}`)
        }
      }
    }

    res.json(results)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Failed to process file' })
  }
}