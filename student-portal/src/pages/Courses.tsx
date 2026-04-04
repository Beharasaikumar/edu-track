import { useEffect, useState } from 'react'
import { coursesApi } from '@/api/courses'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { BookOpen, User, Hash, Star } from 'lucide-react'

interface Course {
  code: string
  name: string
  faculty: string
  credits: number
  type: string
  grade: string
  total_marks: number
}

const gradeColor: Record<string, string> = {
  'A+': 'bg-emerald-100 text-emerald-700',
  'A': 'bg-blue-100 text-blue-700',
  'B+': 'bg-violet-100 text-violet-700',
  'B': 'bg-amber-100 text-amber-700',
  'C': 'bg-red-100 text-red-700',
}

const typeColor: Record<string, string> = {
  'Core': 'bg-slate-100 text-slate-600',
  'Elective': 'bg-purple-100 text-purple-600',
  'Lab': 'bg-orange-100 text-orange-600',
}

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    coursesApi.getCourses()
      .then(setCourses)
      .finally(() => setLoading(false))
  }, [])

  const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0)
  const avgMarks = courses.length
    ? Math.round(courses.reduce((sum, c) => sum + (c.total_marks ?? 0), 0) / courses.length)
    : 0

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Courses</h1>
        <p className="text-slate-500 text-sm mt-1">Current semester — enrolled courses and grades</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-slate-200 shadow-none">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
              <BookOpen size={18} className="text-slate-700" />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide font-medium">Courses</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '—' : courses.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 shadow-none">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
              <Hash size={18} className="text-slate-700" />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide font-medium">Total Credits</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '—' : totalCredits}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 shadow-none">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
              <Star size={18} className="text-slate-700" />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide font-medium">Avg Marks</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '—' : `${avgMarks}/100`}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200 shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-slate-800">Enrolled Courses</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {courses.map((course) => (
                <div key={course.code} className="flex items-center justify-between py-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center shrink-0">
                      <span className="text-white text-xs font-bold">{course.code.slice(-2)}</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{course.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <User size={12} className="text-slate-400" />
                        <span className="text-xs text-slate-400">{course.faculty}</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-xs text-slate-400">{course.credits} credits</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={`text-xs px-2 py-0.5 rounded-md font-medium ${typeColor[course.type] ?? 'bg-slate-100 text-slate-600'}`}>
                      {course.type}
                    </Badge>
                    <span className="text-sm text-slate-500 w-14 text-right">{course.total_marks ?? '—'}/100</span>
                    <Badge className={`text-xs font-semibold px-2 py-0.5 rounded-md w-10 text-center ${gradeColor[course.grade] ?? 'bg-slate-100 text-slate-600'}`}>
                      {course.grade ?? '—'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}