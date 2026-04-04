export interface Student {
  id: number
  user_id: number
  roll_number: string
  name: string
  email: string
  department: string
  year: number
  semester: number
  photo_url: string | null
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

export interface JwtPayload {
  userId: number
  studentId?: number
  adminId?: number
  email: string
  role: string
}