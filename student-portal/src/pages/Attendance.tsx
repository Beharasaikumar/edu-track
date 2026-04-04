import { useEffect, useState } from 'react'
import { attendanceApi } from '@/api/attendance'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertTriangle, CheckCircle, CalendarCheck } from 'lucide-react'

interface AttendanceRecord {
  course_code: string
  course_name: string
  total_classes: number
  attended_classes: number
  percentage: number
}

function classesNeeded(total: number, attended: number): number | null {
  if (attended / total >= 0.75) return null
  let extra = 0
  while ((attended + extra) / (total + extra) < 0.75) extra++
  return extra
}

export default function Attendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    attendanceApi.getAttendance()
      .then(setRecords)
      .finally(() => setLoading(false))
  }, [])

  const avg = records.length
    ? Math.round(records.reduce((s, a) => s + Number(a.percentage), 0) / records.length)
    : 0
  const safe = records.filter((a) => Number(a.percentage) >= 75).length
  const atRisk = records.length - safe

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Attendance</h1>
        <p className="text-slate-500 text-sm mt-1">Current semester — subject-wise attendance tracker</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-slate-200 shadow-none">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
              <CalendarCheck size={18} className="text-slate-700" />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide font-medium">Average</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '—' : `${avg}%`}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 shadow-none">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
              <CheckCircle size={18} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide font-medium">Safe</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '—' : `${safe} subjects`}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 shadow-none">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
              <AlertTriangle size={18} className="text-red-500" />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wide font-medium">At Risk</p>
              <p className="text-2xl font-bold text-slate-900">{loading ? '—' : `${atRisk} subjects`}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200 shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-slate-800">Subject-wise Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-slate-100">
          {loading ? (
            <div className="space-y-4 py-2">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : records.map((item) => {
            const pct = Number(item.percentage)
            const needed = classesNeeded(item.total_classes, item.attended_classes)
            const status = pct >= 85 ? 'good' : pct >= 75 ? 'ok' : 'risk'
            return (
              <div key={item.course_code} className="py-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{item.course_name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{item.attended_classes} / {item.total_classes} classes attended</p>
                  </div>
                  <Badge className={
                    status === 'good' ? 'bg-emerald-100 text-emerald-700 text-xs' :
                    status === 'ok' ? 'bg-amber-100 text-amber-700 text-xs' :
                    'bg-red-100 text-red-700 text-xs'
                  }>
                    {pct}%
                  </Badge>
                </div>
                <Progress value={pct} className="h-2 bg-slate-100" />
                {needed && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertTriangle size={11} />
                    Attend {needed} more classes to reach 75%
                  </p>
                )}
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}