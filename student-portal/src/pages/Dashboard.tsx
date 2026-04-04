import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { resultsApi } from '@/api/results'
import { attendanceApi } from '@/api/attendance'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts'
import { TrendingUp, BookOpen, CalendarCheck, Award } from 'lucide-react'

interface AttendanceRecord {
  course_code: string
  course_name: string
  percentage: number
}

interface Grade {
  course_code: string
  course_name: string
  credits: number
  total_marks: number
  grade: string
  semester: number
}

interface Summary {
  semester: number
  sgpa: number
  cgpa: number
  total_credits: number
}

const gradeColor: Record<string, string> = {
  'A+': 'bg-emerald-100 text-emerald-700',
  'A': 'bg-blue-100 text-blue-700',
  'B+': 'bg-violet-100 text-violet-700',
  'B': 'bg-amber-100 text-amber-700',
  'C': 'bg-red-100 text-red-700',
}

export default function Dashboard() {
  const { user } = useAuth()
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [grades, setGrades] = useState<Grade[]>([])
  const [summary, setSummary] = useState<Summary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([resultsApi.getResults(), attendanceApi.getAttendance()])
      .then(([results, att]) => {
        setGrades(results.grades)
        setSummary(results.summary)
        setAttendance(att)
      })
      .finally(() => setLoading(false))
  }, [])

  const latestSummary = summary[0]
  const cgpa = latestSummary ? Number(latestSummary.cgpa).toFixed(2) : '—'
  const sgpa = latestSummary ? Number(latestSummary.sgpa).toFixed(2) : '—'
  const totalCredits = summary.reduce((s, sem) => s + sem.total_credits, 0)
  const avgAttendance = attendance.length
    ? (attendance.reduce((s, a) => s + Number(a.percentage), 0) / attendance.length).toFixed(1)
    : '—'

  const currentSem = latestSummary?.semester
  const recentGrades = grades.filter((g) => g.semester === currentSem).slice(0, 4)
  const gpaData = [...summary].reverse().map((s) => ({
    semester: `Sem ${s.semester}`,
    gpa: Number(s.sgpa),
  }))
  const cgpaValue = latestSummary ? Number(latestSummary.cgpa) : 0

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Good morning, {user?.name?.split(' ')[0] ?? 'Student'}
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          {user?.department} · Year {user?.year} · Semester {user?.semester}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: 'CGPA', value: cgpa, icon: TrendingUp },
          { label: 'Current SGPA', value: sgpa, icon: Award },
          { label: 'Avg Attendance', value: avgAttendance !== '—' ? `${avgAttendance}%` : '—', icon: CalendarCheck },
          { label: 'Credits Earned', value: totalCredits || '—', icon: BookOpen },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label} className="border-slate-200 shadow-none">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                <Icon size={20} className="text-slate-700" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">{label}</p>
                {loading ? <Skeleton className="h-8 w-16 mt-1" /> : (
                  <p className="text-2xl font-bold text-slate-900">{value}</p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2 border-slate-200 shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-slate-800">GPA Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-52 w-full" /> : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={gpaData} barSize={36}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="semester" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[6, 10]} tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 13 }} cursor={{ fill: '#f8fafc' }} />
                  <Bar dataKey="gpa" fill="#1e293b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-slate-800">Overall CGPA</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center py-6">
            <div className="relative w-44 h-44">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#f1f5f9" strokeWidth="10" />
                <circle
                  cx="50" cy="50" r="40"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${(cgpaValue / 10) * 251.2} 251.2`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-3xl font-bold text-slate-900">{cgpa}</p>
                <p className="text-xs text-slate-400 mt-1">out of 10.00</p>
              </div>
            </div>
            <div className="flex gap-6 mt-4 text-center">
              <div>
                <p className="text-xs text-slate-400">This Semester</p>
                <p className="text-sm font-semibold text-slate-700">{sgpa}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Credits</p>
                <p className="text-sm font-semibold text-slate-700">{totalCredits || '—'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-slate-800">Attendance by Subject</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? [...Array(5)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />) :
              attendance.map((item) => (
                <div key={item.course_code}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-700 font-medium">{item.course_name}</span>
                    <span className={Number(item.percentage) < 80 ? 'text-red-500 font-semibold' : 'text-slate-500'}>
                      {item.percentage}%
                    </span>
                  </div>
                  <Progress value={Number(item.percentage)} className="h-2 bg-slate-100" />
                </div>
              ))}
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-slate-800">Recent Grades</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? [...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />) :
              recentGrades.map((item) => (
                <div key={item.course_code} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-slate-800">{item.course_name}</p>
                    <p className="text-xs text-slate-400">{item.course_code} · {item.credits} credits</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-slate-600">{item.total_marks}/100</span>
                    <Badge className={`text-xs font-semibold px-2 py-0.5 rounded-md ${gradeColor[item.grade] ?? 'bg-slate-100 text-slate-600'}`}>
                      {item.grade}
                    </Badge>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}