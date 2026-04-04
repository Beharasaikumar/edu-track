export interface AuthUser {
  id: number
  studentId?: number
  adminId?: number
  email: string
  name: string
  rollNumber?: string
  department?: string
  year?: number
  semester?: number
  designation?: string
  role: 'student' | 'admin'
}

export interface LoginCredentials {
  email: string
  password: string
  role: 'student' | 'admin'
}

export interface AuthResponse {
  token: string
  user: AuthUser
}

export interface Student {
  id: number
  user_id: number
  roll_number: string
  name: string
  email: string
  department: string
  year: number
  semester: number
  date_of_birth: string | null
  gender: string | null
  blood_group: string | null
  mobile: string | null
  address: string | null
  program: string | null
  batch: string | null
  section: string | null
  faculty_advisor: string | null
}

export interface Course {
  id: number
  code: string
  name: string
  credits: number
  faculty: string
  semester: number
  department: string
  type: string
  category: string
}

export interface AttendanceRecord {
  course_code: string
  course_name: string
  total_classes: number
  attended_classes: number
  percentage: number
  semester: number
}

export interface Grade {
  course_code: string
  course_name: string
  credits: number
  grade: string
  semester: number
}

export interface SessionalGrade {
  course_code: string
  course_name: string
  type: string
  category: string
  sessional_number: number
  marks: number
  grade: string
  month: string
  year: number
  semester: number
}

export interface SemesterSummary {
  semester: number
  sgpa: number
  cgpa: number
  total_credits: number
}

export interface Announcement {
  id: number
  title: string
  content: string
  course_name: string | null
  course_code: string | null
  created_at: string
}

export interface Assignment {
  id: number
  title: string
  type: string
  last_date: string
  course_name: string
  course_code: string
  status: 'Pending' | 'Submitted' | 'Approved'
}