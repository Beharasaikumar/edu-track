import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Mail, Hash, Building2, Calendar, BookOpen, GraduationCap } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

const personalDetails = [
  { label: 'Date of Birth', value: '12 March 2003' },
  { label: 'Gender', value: 'Male' },
  { label: 'Blood Group', value: 'O+' },
  { label: 'Nationality', value: 'Indian' },
  { label: 'Mobile', value: '+91 98765 43210' },
  { label: 'Address', value: 'Visakhapatnam, Andhra Pradesh' },
]

const academicDetails = [
  { label: 'Program', value: 'B.Tech' },
  { label: 'Specialization', value: 'Computer Science & Engineering' },
  { label: 'Batch', value: '2021 – 2025' },
  { label: 'Admission Type', value: 'Regular' },
  { label: 'Section', value: 'A' },
  { label: 'Faculty Advisor', value: 'Dr. R. Sharma' },
]

export default function Profile() {
  const { user } = useAuth()

  const initials = user?.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? 'ST'

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile</h1>
        <p className="text-slate-500 text-sm mt-1">Your personal and academic information</p>
      </div>

      <Card className="border-slate-200 shadow-none">
        <CardContent className="p-6">
          <div className="flex items-center gap-6">
            <Avatar className="w-20 h-20">
              <AvatarFallback className="bg-slate-900 text-white text-2xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
              <div className="flex flex-wrap items-center gap-3 mt-2">
                <div className="flex items-center gap-1.5 text-slate-500 text-sm">
                  <Hash size={14} />
                  {user?.rollNumber}
                </div>
                <div className="flex items-center gap-1.5 text-slate-500 text-sm">
                  <Mail size={14} />
                  {user?.email}
                </div>
                <div className="flex items-center gap-1.5 text-slate-500 text-sm">
                  <Building2 size={14} />
                  {user?.department}
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <Badge className="bg-slate-100 text-slate-700 text-xs">Year {user?.year}</Badge>
                <Badge className="bg-slate-100 text-slate-700 text-xs">Semester {user?.semester}</Badge>
                <Badge className="bg-emerald-100 text-emerald-700 text-xs">Active</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-slate-800 flex items-center gap-2">
              <Calendar size={16} className="text-slate-500" />
              Personal Details
            </CardTitle>
          </CardHeader>
          <Separator className="mb-4" />
          <CardContent className="space-y-4">
            {personalDetails.map((item) => (
              <div key={item.label} className="flex justify-between items-center">
                <span className="text-sm text-slate-400">{item.label}</span>
                <span className="text-sm font-medium text-slate-800">{item.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-slate-800 flex items-center gap-2">
              <GraduationCap size={16} className="text-slate-500" />
              Academic Details
            </CardTitle>
          </CardHeader>
          <Separator className="mb-4" />
          <CardContent className="space-y-4">
            {academicDetails.map((item) => (
              <div key={item.label} className="flex justify-between items-center">
                <span className="text-sm text-slate-400">{item.label}</span>
                <span className="text-sm font-medium text-slate-800">{item.value}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200 shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-slate-800 flex items-center gap-2">
            <BookOpen size={16} className="text-slate-500" />
            Academic Summary
          </CardTitle>
        </CardHeader>
        <Separator className="mb-4" />
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'CGPA', value: '8.90' },
              { label: 'Credits Earned', value: '64' },
              { label: 'Backlogs', value: '0' },
              { label: 'Rank', value: '#12' },
            ].map((item) => (
              <div key={item.label} className="bg-slate-50 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-slate-900">{item.value}</p>
                <p className="text-xs text-slate-400 mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}