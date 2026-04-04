import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Users, BookMarked, Megaphone, ClipboardList } from 'lucide-react'

interface DashboardData {
  counts: { students: number; courses: number; announcements: number; assignments: number }
  recentStudents: { name: string; roll_number: string; department: string; semester: number }[]
  recentAnnouncements: { title: string; created_at: string }[]
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi.getDashboard()
      .then(setData)
      .finally(() => setLoading(false))
  }, [])

  const stats = [
    { label: 'Total Students', value: data?.counts.students, icon: Users },
    { label: 'Total Courses', value: data?.counts.courses, icon: BookMarked },
    { label: 'Announcements', value: data?.counts.announcements, icon: Megaphone },
    { label: 'Assignments', value: data?.counts.assignments, icon: ClipboardList },
  ]

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name}</h1>
        <p className="text-gray-500 text-sm mt-1">{user?.department} · {user?.designation}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <Card key={label} className="border-gray-200 shadow-none rounded-2xl">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: '#FEE2E2' }}>
                <Icon size={20} style={{ color: '#B00000' }} />
              </div>
              <div>
                <p className="text-xs text-gray-500 font-medium">{label}</p>
                {loading ? <Skeleton className="h-7 w-12 mt-1" /> : (
                  <p className="text-2xl font-bold text-gray-900">{value}</p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="border-gray-200 shadow-none rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-gray-800">Recent Students</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-gray-100">
            {loading ? [...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 my-2" />) :
              data?.recentStudents.map((s) => (
                <div key={s.roll_number} className="py-3 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{s.name}</p>
                    <p className="text-xs text-gray-400">{s.roll_number} · {s.department}</p>
                  </div>
                  <span className="text-xs text-gray-500">Sem {s.semester}</span>
                </div>
              ))}
          </CardContent>
        </Card>

        <Card className="border-gray-200 shadow-none rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-gray-800">Recent Announcements</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-gray-100">
            {loading ? [...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 my-2" />) :
              data?.recentAnnouncements.map((a, i) => (
                <div key={i} className="py-3">
                  <p className="text-sm font-medium text-gray-800 truncate">{a.title}</p>
                  <p className="text-xs text-gray-400">{new Date(a.created_at).toLocaleDateString()}</p>
                </div>
              ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}