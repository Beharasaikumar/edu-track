import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/context/AuthContext'
import { useAuth } from '@/hooks/useAuth'
import { Toaster } from '@/components/ui/sonner'
import type { ReactNode } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import Attendance from '@/pages/Attendance'
import Results from '@/pages/Results'
import Courses from '@/pages/Courses'
import Profile from '@/pages/Profile'
import Assignments from '@/pages/Assignments'
import Announcements from '@/pages/Announcements'
import AdminDashboard from '@/pages/admin/AdminDashboard'
import AdminStudents from '@/pages/admin/AdminStudents'
import AdminCourses from '@/pages/admin/AdminCourses'
import AdminAttendance from '@/pages/admin/AdminAttendance'
import AdminGrades from '@/pages/admin/AdminGrades'
import AdminSessional from '@/pages/admin/AdminSessional'
import AdminAssignments from '@/pages/admin/AdminAssignments'
import AdminAnnouncements from '@/pages/admin/AdminAnnouncements'
import AdminDepartments from '@/pages/admin/AdminDepartments'
import AdminExamSchedule from '@/pages/admin/AdminexamSchedule'
import ExamSchedule from '@/pages/ExamSchedule'

function ProtectedRoute({ children, role }: { children: ReactNode; role?: 'student' | 'admin' }) {
  const { isAuthenticated, isLoading, user } = useAuth()
  if (isLoading) return (
    <div className="flex items-center justify-center h-screen">
      <div className="w-6 h-6 border-2 border-red-700 border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (role && user?.role !== role) return <Navigate to="/login" replace />
  return <>{children}</>
}

function AppRoutes() {
  const { isAuthenticated, user } = useAuth()
  return (
    <Routes>
      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to={user?.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />
            : <Login />
        }
      />
      <Route element={<ProtectedRoute role="student"><AppLayout /></ProtectedRoute>}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/results" element={<Results />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/assignments" element={<Assignments />} />
        <Route path="/announcements" element={<Announcements />} />
      </Route>
      <Route element={<ProtectedRoute role="admin"><AppLayout /></ProtectedRoute>}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/students" element={<AdminStudents />} />
        <Route path="/admin/courses" element={<AdminCourses />} />
        <Route path="/admin/attendance" element={<AdminAttendance />} />
        <Route path="/admin/grades" element={<AdminGrades />} />
        <Route path="/admin/sessional" element={<AdminSessional />} />
        <Route path="/admin/assignments" element={<AdminAssignments />} />
        <Route path="/admin/announcements" element={<AdminAnnouncements />} />
        <Route path="/admin/departments" element={<AdminDepartments />} />
        <Route path="/exam-schedule" element={<ExamSchedule />} />
<Route path="/admin/exam-schedule" element={<AdminExamSchedule />} />
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  )
}