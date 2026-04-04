import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import type { Student, Course } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']

export default function AdminSessional() {
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [form, setForm] = useState({ student_id: '', course_id: '', semester: '', sessional_number: '1', marks: '', grade: '', month: '', year: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    adminApi.getStudents().then(setStudents)
    adminApi.getCourses().then(setCourses)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await adminApi.upsertSessionalGrade({
        student_id: Number(form.student_id),
        course_id: Number(form.course_id),
        semester: Number(form.semester),
        sessional_number: Number(form.sessional_number),
        marks: Number(form.marks),
        grade: form.grade,
        month: form.month,
        year: Number(form.year),
      })
      toast.success('Sessional grade saved')
      setForm(p => ({ ...p, marks: '', grade: '', student_id: '', course_id: '' }))
    } catch { toast.error('Failed to save grade') }
    finally { setSaving(false) }
  }

  const studentOpts = students.map(s => ({ value: String(s.id), label: `${s.name} (${s.roll_number})` }))
  const courseOpts = courses.map(c => ({ value: String(c.id), label: `${c.code} — ${c.name}` }))

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Sessional Grades</h1>
        <p className="text-gray-500 text-sm mt-1">Enter Sessional I and Sessional II marks</p>
      </div>

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardHeader className="pb-2"><CardTitle className="text-base font-semibold">Enter Sessional Grade</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="col-span-2 space-y-1">
              <Label className="text-xs text-gray-600">Student *</Label>
              <select value={form.student_id} onChange={e => setForm(p => ({ ...p, student_id: e.target.value }))} required
                className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
                <option value="">Select student...</option>
                {studentOpts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div className="col-span-2 space-y-1">
              <Label className="text-xs text-gray-600">Course *</Label>
              <select value={form.course_id} onChange={e => setForm(p => ({ ...p, course_id: e.target.value }))} required
                className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
                <option value="">Select course...</option>
                {courseOpts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            {[
              { k: 'semester', label: 'Semester', type: 'number' },
              { k: 'marks', label: 'Marks', type: 'number' },
              { k: 'grade', label: 'Grade' },
              { k: 'year', label: 'Year', type: 'number' },
            ].map(({ k, label, type }) => (
              <div key={k} className="space-y-1">
                <Label className="text-xs text-gray-600">{label} *</Label>
                <Input type={type ?? 'text'} value={form[k as keyof typeof form]}
                  onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
                  required className="h-9 text-sm border-gray-200 rounded-lg" />
              </div>
            ))}
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Sessional Number *</Label>
              <select value={form.sessional_number} onChange={e => setForm(p => ({ ...p, sessional_number: e.target.value }))}
                className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
                <option value="1">Sessional I</option>
                <option value="2">Sessional II</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Month *</Label>
              <select value={form.month} onChange={e => setForm(p => ({ ...p, month: e.target.value }))} required
                className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
                <option value="">Select month...</option>
                {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div className="col-span-2 md:col-span-4">
              <Button type="submit" disabled={saving} className="text-white rounded-xl" style={{ backgroundColor: '#B00000' }}>
                {saving ? 'Saving...' : 'Save Sessional Grade'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}