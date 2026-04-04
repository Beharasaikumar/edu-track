import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import type { Student, Course } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

export default function AdminAttendance() {
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [form, setForm] = useState({ student_id: '', course_id: '', semester: '', total_classes: '', attended_classes: '' })
  const [saving, setSaving] = useState(false)
  const [enrollForm, setEnrollForm] = useState({ student_id: '', course_id: '', semester: '' })

  useEffect(() => {
    adminApi.getStudents().then(setStudents)
    adminApi.getCourses().then(setCourses)
  }, [])

  const handleAttendance = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await adminApi.upsertAttendance({
        student_id: Number(form.student_id),
        course_id: Number(form.course_id),
        semester: Number(form.semester),
        total_classes: Number(form.total_classes),
        attended_classes: Number(form.attended_classes),
      })
      toast.success('Attendance updated')
      setForm({ student_id: '', course_id: '', semester: '', total_classes: '', attended_classes: '' })
    } catch { toast.error('Failed to update attendance') }
    finally { setSaving(false) }
  }

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await adminApi.enrollStudent({
        student_id: Number(enrollForm.student_id),
        course_id: Number(enrollForm.course_id),
        semester: Number(enrollForm.semester),
      })
      toast.success('Student enrolled successfully')
      setEnrollForm({ student_id: '', course_id: '', semester: '' })
    } catch { toast.error('Failed to enroll student') }
  }

  const sel = (k: keyof typeof form, label: string, opts: { value: string; label: string }[]) => (
    <div className="space-y-1">
      <Label className="text-xs text-gray-600">{label} *</Label>
      <select value={form[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
        required className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
        <option value="">Select...</option>
        {opts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )

  const studentOpts = students.map(s => ({ value: String(s.id), label: `${s.name} (${s.roll_number})` }))
  const courseOpts = courses.map(c => ({ value: String(c.id), label: `${c.code} — ${c.name}` }))

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Attendance Management</h1>
        <p className="text-gray-500 text-sm mt-1">Enroll students in courses and update attendance</p>
      </div>

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardHeader className="pb-2"><CardTitle className="text-base font-semibold">Enroll Student in Course</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleEnroll} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Student *</Label>
              <select value={enrollForm.student_id} onChange={e => setEnrollForm(p => ({ ...p, student_id: e.target.value }))}
                required className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
                <option value="">Select student...</option>
                {studentOpts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Course *</Label>
              <select value={enrollForm.course_id} onChange={e => setEnrollForm(p => ({ ...p, course_id: e.target.value }))}
                required className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
                <option value="">Select course...</option>
                {courseOpts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Semester *</Label>
              <Input type="number" value={enrollForm.semester} onChange={e => setEnrollForm(p => ({ ...p, semester: e.target.value }))}
                required className="h-9 text-sm border-gray-200 rounded-lg" />
            </div>
            <div className="flex items-end">
              <Button type="submit" className="text-white rounded-xl w-full" style={{ backgroundColor: '#B00000' }}>Enroll</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardHeader className="pb-2"><CardTitle className="text-base font-semibold">Update Attendance</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleAttendance} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sel('student_id', 'Student', studentOpts)}
            {sel('course_id', 'Course', courseOpts)}
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Semester *</Label>
              <Input type="number" value={form.semester} onChange={e => setForm(p => ({ ...p, semester: e.target.value }))}
                required className="h-9 text-sm border-gray-200 rounded-lg" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Total Classes *</Label>
              <Input type="number" value={form.total_classes} onChange={e => setForm(p => ({ ...p, total_classes: e.target.value }))}
                required className="h-9 text-sm border-gray-200 rounded-lg" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Attended Classes *</Label>
              <Input type="number" value={form.attended_classes} onChange={e => setForm(p => ({ ...p, attended_classes: e.target.value }))}
                required className="h-9 text-sm border-gray-200 rounded-lg" />
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={saving} className="text-white rounded-xl w-full" style={{ backgroundColor: '#B00000' }}>
                {saving ? 'Saving...' : 'Update Attendance'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}