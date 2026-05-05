import { useEffect, useState } from 'react'
import { examApi } from '@/api/results'
import { useAuth } from '@/hooks/useAuth'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { CalendarDays, Clock, MapPin, BookOpen } from 'lucide-react'

interface ExamSchedule {
  id: number
  exam_name: string
  exam_type: string
  course_name: string | null
  course_code: string | null
  department: string
  semester: number
  academic_year: string
  batch: string | null
  section: string | null
  exam_date: string
  start_time: string
  end_time: string
  venue: string | null
  notes: string | null
}

const typeColor: Record<string, string> = {
  'Sessional': 'bg-blue-100 text-blue-700',
  'Mid Semester': 'bg-amber-100 text-amber-700',
  'End Semester': 'bg-red-100 text-red-700',
  'Quiz': 'bg-purple-100 text-purple-700',
  'Practical': 'bg-green-100 text-green-700',
}

function daysUntil(dateStr: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const exam = new Date(dateStr)
  exam.setHours(0, 0, 0, 0)
  return Math.ceil((exam.getTime() - today.getTime()) / 86400000)
}

function DaysBadge({ days }: { days: number }) {
  if (days < 0) return <span className="text-xs text-gray-400">Completed</span>
  if (days === 0) return <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">Today</span>
  if (days <= 3) return <span className="text-xs font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">{days}d away</span>
  if (days <= 7) return <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">{days}d away</span>
  return <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{days}d away</span>
}

export default function ExamSchedule() {
  const { user } = useAuth()
  const [schedules, setSchedules] = useState<ExamSchedule[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'upcoming' | 'all'>('upcoming')

  useEffect(() => {
    if (!user?.studentId) return
    examApi.getMySchedule(user.studentId)
      .then(setSchedules)
      .finally(() => setLoading(false))
  }, [user?.studentId])

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const displayed = filter === 'upcoming'
    ? schedules.filter(s => new Date(s.exam_date) >= today)
    : schedules

  const grouped = displayed.reduce<Record<string, ExamSchedule[]>>((acc, s) => {
    const key = s.exam_date
    if (!acc[key]) acc[key] = []
    acc[key].push(s)
    return acc
  }, {})

  const sortedDates = Object.keys(grouped).sort()

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#B00000' }}>
            <CalendarDays size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Exam Schedule</h1>
            <p className="text-gray-500 text-sm mt-0.5">
              {user?.department} · Semester {user?.semester}
              {user?.batch ? ` · ${user.batch}` : ''}
              {user?.section ? ` · Section ${user.section}` : ''}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {(['upcoming', 'all'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors capitalize ${filter === f ? 'text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              style={filter === f ? { backgroundColor: '#B00000' } : {}}
            >
              {f === 'upcoming' ? 'Upcoming' : 'All Exams'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
      ) : schedules.length === 0 ? (
        <div className="text-center py-20 text-gray-400">No exam schedules available yet</div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-20 text-gray-400">No upcoming exams</div>
      ) : (
        <div className="space-y-6">
          {sortedDates.map(date => {
            const days = daysUntil(date)
            const dayExams = grouped[date]
            const dateObj = new Date(date)
            const isPast = days < 0
            return (
              <div key={date}>
                <div className="flex items-center gap-3 mb-3">
                  <div className={`text-center px-3 py-1.5 rounded-xl min-w-16 ${isPast ? 'bg-gray-100' : 'text-white'}`}
                    style={!isPast ? { backgroundColor: '#B00000' } : {}}>
                    <p className={`text-xs font-medium ${isPast ? 'text-gray-400' : 'text-red-100'}`}>
                      {dateObj.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase()}
                    </p>
                    <p className={`text-xl font-bold leading-none ${isPast ? 'text-gray-400' : 'text-white'}`}>
                      {dateObj.getDate()}
                    </p>
                    <p className={`text-xs ${isPast ? 'text-gray-400' : 'text-red-100'}`}>
                      {dateObj.toLocaleDateString('en-GB', { month: 'short' })}
                    </p>
                  </div>
                  <div>
                    <p className={`text-sm font-semibold ${isPast ? 'text-gray-400' : 'text-gray-700'}`}>
                      {dateObj.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    <DaysBadge days={days} />
                  </div>
                </div>

                <div className="space-y-3 ml-20">
                  {dayExams.map(exam => (
                    <Card key={exam.id} className={`border shadow-none rounded-2xl transition-all ${isPast ? 'border-gray-100 opacity-60' : 'border-gray-200 hover:border-red-200'}`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-2">
                              <h3 className="text-sm font-bold text-gray-900">{exam.exam_name}</h3>
                              <Badge className={`text-xs px-2 py-0.5 rounded-md ${typeColor[exam.exam_type] ?? 'bg-gray-100 text-gray-600'}`}>
                                {exam.exam_type}
                              </Badge>
                              {exam.section && (
                                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                                  Section {exam.section}
                                </span>
                              )}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {exam.course_name && (
                                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                  <BookOpen size={12} className="shrink-0" />
                                  <span>{exam.course_code} — {exam.course_name}</span>
                                </div>
                              )}
                              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                <Clock size={12} className="shrink-0" />
                                <span>{exam.start_time?.slice(0, 5)} – {exam.end_time?.slice(0, 5)}</span>
                              </div>
                              {exam.venue && (
                                <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                  <MapPin size={12} className="shrink-0" />
                                  <span>{exam.venue}</span>
                                </div>
                              )}
                            </div>
                            {exam.notes && (
                              <p className="text-xs text-gray-400 mt-2 italic">{exam.notes}</p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}