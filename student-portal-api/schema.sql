-- EduTrack - Student Portal Database Schema
-- PostgreSQL Schema for complete database setup

-- Drop existing tables if they exist (in reverse dependency order)
DROP TABLE IF EXISTS assignment_submissions CASCADE;
DROP TABLE IF EXISTS assignments CASCADE;
DROP TABLE IF EXISTS exam_schedules CASCADE;
DROP TABLE IF EXISTS academic_years CASCADE;
DROP TABLE IF EXISTS announcements CASCADE;
DROP TABLE IF EXISTS sessional_grades CASCADE;
DROP TABLE IF EXISTS semester_summary CASCADE;
DROP TABLE IF EXISTS grades CASCADE;
DROP TABLE IF EXISTS attendance CASCADE;
DROP TABLE IF EXISTS enrollments CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS departments CASCADE;
DROP TABLE IF EXISTS admins CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users table (base authentication table)
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('student', 'admin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Departments table
CREATE TABLE departments (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Students table
CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  roll_number VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(255),
  department VARCHAR(100),
  year INTEGER,
  semester INTEGER,
  date_of_birth DATE,
  gender VARCHAR(20),
  blood_group VARCHAR(10),
  mobile VARCHAR(15),
  address TEXT,
  program VARCHAR(100),
  batch VARCHAR(50),
  section VARCHAR(50),
  faculty_advisor VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admins table
CREATE TABLE admins (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  department VARCHAR(100),
  designation VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses table
CREATE TABLE courses (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(200) NOT NULL,
  credits INTEGER NOT NULL,
  faculty VARCHAR(150),
  semester INTEGER,
  department VARCHAR(100),
  type VARCHAR(50),
  category VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enrollments table (student course enrollment)
CREATE TABLE enrollments (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  semester INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(student_id, course_id, semester)
);

-- Attendance table
CREATE TABLE attendance (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  semester INTEGER NOT NULL,
  total_classes INTEGER DEFAULT 0,
  attended_classes INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(student_id, course_id, semester)
);

-- Grades table
CREATE TABLE grades (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  semester INTEGER NOT NULL,
  grade VARCHAR(10),
  internal_marks DECIMAL(5, 2),
  external_marks DECIMAL(5, 2),
  total_marks DECIMAL(5, 2),
  grade_points DECIMAL(3, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(student_id, course_id, semester)
);

-- Semester Summary table (GPA, SGPA, CGPA)
CREATE TABLE semester_summary (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  semester INTEGER NOT NULL,
  sgpa DECIMAL(4, 2),
  cgpa DECIMAL(4, 2),
  total_credits INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(student_id, semester)
);

-- Sessional Grades table (quiz, mid-semester, etc.)
CREATE TABLE sessional_grades (
  id SERIAL PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  semester INTEGER NOT NULL,
  sessional_number INTEGER NOT NULL,
  marks DECIMAL(5, 2),
  grade VARCHAR(10),
  month VARCHAR(20),
  year INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(student_id, course_id, semester, sessional_number)
);

-- Announcements table
CREATE TABLE announcements (
  id SERIAL PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  title VARCHAR(300) NOT NULL,
  content TEXT NOT NULL,
  course_id INTEGER REFERENCES courses(id) ON DELETE SET NULL,
  department VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Assignments table
CREATE TABLE assignments (
  id SERIAL PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(300) NOT NULL,
  type VARCHAR(50),
  last_date DATE,
  semester INTEGER,
  department VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Assignment Submissions table
CREATE TABLE assignment_submissions (
  id SERIAL PRIMARY KEY,
  assignment_id INTEGER NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'Pending',
  submitted_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(assignment_id, student_id)
);

-- Academic Years table
CREATE TABLE academic_years (
  id SERIAL PRIMARY KEY,
  year VARCHAR(20) NOT NULL UNIQUE,
  is_current BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Exam Schedules table
CREATE TABLE exam_schedules (
  id SERIAL PRIMARY KEY,
  academic_year_id INTEGER NOT NULL REFERENCES academic_years(id) ON DELETE CASCADE,
  department VARCHAR(100),
  semester INTEGER,
  batch VARCHAR(50),
  section VARCHAR(50),
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  exam_date DATE,
  start_time TIME,
  end_time TIME,
  room_location VARCHAR(200),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_students_user_id ON students(user_id);
CREATE INDEX idx_students_roll_number ON students(roll_number);
CREATE INDEX idx_students_department ON students(department);
CREATE INDEX idx_admins_user_id ON admins(user_id);
CREATE INDEX idx_courses_code ON courses(code);
CREATE INDEX idx_courses_semester ON courses(semester);
CREATE INDEX idx_courses_department ON courses(department);
CREATE INDEX idx_enrollments_student_id ON enrollments(student_id);
CREATE INDEX idx_enrollments_course_id ON enrollments(course_id);
CREATE INDEX idx_attendance_student_id ON attendance(student_id);
CREATE INDEX idx_attendance_course_id ON attendance(course_id);
CREATE INDEX idx_grades_student_id ON grades(student_id);
CREATE INDEX idx_grades_course_id ON grades(course_id);
CREATE INDEX idx_semester_summary_student_id ON semester_summary(student_id);
CREATE INDEX idx_sessional_grades_student_id ON sessional_grades(student_id);
CREATE INDEX idx_sessional_grades_course_id ON sessional_grades(course_id);
CREATE INDEX idx_announcements_admin_id ON announcements(admin_id);
CREATE INDEX idx_announcements_course_id ON announcements(course_id);
CREATE INDEX idx_assignments_admin_id ON assignments(admin_id);
CREATE INDEX idx_assignments_course_id ON assignments(course_id);
CREATE INDEX idx_assignment_submissions_assignment_id ON assignment_submissions(assignment_id);
CREATE INDEX idx_assignment_submissions_student_id ON assignment_submissions(student_id);
CREATE INDEX idx_exam_schedules_academic_year_id ON exam_schedules(academic_year_id);
CREATE INDEX idx_exam_schedules_course_id ON exam_schedules(course_id);

-- Sample data for initial setup (optional - comment out if not needed)

-- Create a default department
INSERT INTO departments (name) VALUES ('Computer Science & Engineering');
INSERT INTO departments (name) VALUES ('Electronics & Communication Engineering');
INSERT INTO departments (name) VALUES ('Mechanical Engineering');
INSERT INTO departments (name) VALUES ('Civil Engineering');

-- Create sample admin user
INSERT INTO users (email, password_hash, role) VALUES 
('admin@edutrack.in', '$2a$10$FYpVHEUfBkCZVHbZqzaFYexSTiZRqSOwLXvEBL7Z7TnNvWZVVq0vu', 'admin');

-- Get the admin user ID and create admin record
INSERT INTO admins (user_id, name, department, designation) VALUES 
(1, 'Administrator', 'Administration', 'System Admin');

-- Create sample academic year
INSERT INTO academic_years (year, is_current) VALUES ('2025-2026', TRUE);
