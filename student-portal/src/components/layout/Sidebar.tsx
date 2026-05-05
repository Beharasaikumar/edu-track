import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  LayoutDashboard, BookOpen, CalendarCheck, GraduationCap,
  LogOut, User, Megaphone, ClipboardList, Users, BookMarked,
  BarChart3, Building2
} from 'lucide-react'
import { CalendarDays } from 'lucide-react'

const studentNav = [
  { label: 'My Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Attendance', to: '/attendance', icon: CalendarCheck },
  { label: 'Academic Track', to: '/results', icon: BarChart3 },
  { label: 'Assignments', to: '/assignments', icon: ClipboardList },
  { label: 'Announcements', to: '/announcements', icon: Megaphone },
  { label: 'Courses', to: '/courses', icon: BookOpen },
  { label: 'Profile', to: '/profile', icon: User },
  { label: 'Exam Schedule', to: '/exam-schedule', icon: CalendarDays },
]

const adminNav = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Students', to: '/admin/students', icon: Users },
  { label: 'Courses', to: '/admin/courses', icon: BookMarked },
  { label: 'Attendance', to: '/admin/attendance', icon: CalendarCheck },
  { label: 'Grades', to: '/admin/grades', icon: GraduationCap },
  { label: 'Sessional Grades', to: '/admin/sessional', icon: BarChart3 },
  { label: 'Assignments', to: '/admin/assignments', icon: ClipboardList },
  { label: 'Announcements', to: '/admin/announcements', icon: Megaphone },
    { label: 'Departments', to: '/admin/departments', icon: Building2 },
    { label: 'Exam Schedule', to: '/admin/exam-schedule', icon: CalendarDays },
]

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'admin'
  const navItems = isAdmin ? adminNav : studentNav

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const initials = user?.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? 'AV'

  return (
    <aside className="w-60 min-h-screen flex flex-col" style={{ backgroundColor: '#B00000' }}>
      <div className="p-5 flex items-center gap-3 border-b border-red-800">
        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0">
          <span className="font-black text-xs" style={{ color: '#B00000' }}>E</span>
        </div>
        <div>
          <p className="text-white font-bold text-sm leading-none">EduTrack</p>
          <p className="text-red-200 text-xs mt-0.5">
            {isAdmin ? 'Admin Panel' : 'Student Portal'}
          </p>
        </div>
      </div>

      <div className="p-4 border-b border-red-800">
        <div className="flex items-center gap-3">
          <Avatar className="w-9 h-9 shrink-0">
            <AvatarFallback className="text-xs font-bold" style={{ backgroundColor: '#8B0000', color: 'white' }}>
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-red-200 text-xs truncate">
              {isAdmin ? user?.designation : user?.rollNumber}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ label, to, icon: Icon }) => (
          <NavLink key={to} to={to}>
            {({ isActive }) => (
              <div className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer',
                isActive
                  ? 'bg-white text-red-700'
                  : 'text-red-100 hover:bg-red-800 hover:text-white'
              )}>
                <Icon size={17} />
                {label}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-red-800">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-red-200 hover:text-white hover:bg-red-800 px-3 h-10"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          Sign out
        </Button>
      </div>
    </aside>
  )
}