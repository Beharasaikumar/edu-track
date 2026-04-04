import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import type { Student, Course } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

export default function AdminGrades() {
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [gradeForm, setGradeForm] = useState({ student_id: '', course_id: '', semester: '', grade: '' })
  const [summaryForm, setSummaryForm] = useState({ student_id: '', semester: '', sgpa: '', cgpa: '', total_credits: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    adminApi.getStudents().then(setStudents)
    adminApi.getCourses().then(setCourses)
  }, [])

  const handleGrade = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await adminApi.upsertGrade({
        student_id: Number(gradeForm.student_id),
        course_id: Number(gradeForm.course_id),
        semester: Number(gradeForm.semester),
        grade: gradeForm.grade,
      })
      toast.success('Grade saved')
      setGradeForm({ student_id: '', course_id: '', semester: '', grade: '' })
    } catch { toast.error('Failed to save grade') }
    finally { setSaving(false) }
  }

  const handleSummary = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await adminApi.upsertSemesterSummary({
        student_id: Number(summaryForm.student_id),
        semester: Number(summaryForm.semester),
        sgpa: Number(summaryForm.sgpa),
        cgpa: Number(summaryForm.cgpa),
        total_credits: Number(summaryForm.total_credits),
      })
      toast.success('Semester summary saved')
      setSummaryForm({ student_id: '', semester: '', sgpa: '', cgpa: '', total_credits: '' })
    } catch { toast.error('Failed to save summary') }
  }

  const studentOpts = students.map(s => ({ value: String(s.id), label: `${s.name} (${s.roll_number})` }))
  const courseOpts = courses.map(c => ({ value: String(c.id), label: `${c.code} — ${c.name}` }))

  const SelectField = ({ value, onChange, opts, label }: { value: string; onChange: (v: string) => void; opts: { value: string; label: string }[]; label: string }) => (
    <div className="space-y-1">
      <Label className="text-xs text-gray-600">{label} *</Label>
      <select value={value} onChange={e => onChange(e.target.value)} required
        className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
        <option value="">Select...</option>
        {opts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Grades Management</h1>
        <p className="text-gray-500 text-sm mt-1">Enter semester end grades and GPA summary</p>
      </div>

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardHeader className="pb-2"><CardTitle className="text-base font-semibold">Semester End Grade</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleGrade} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <SelectField value={gradeForm.student_id} onChange={v => setGradeForm(p => ({ ...p, student_id: v }))} opts={studentOpts} label="Student" />
            <SelectField value={gradeForm.course_id} onChange={v => setGradeForm(p => ({ ...p, course_id: v }))} opts={courseOpts} label="Course" />
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Semester *</Label>
              <Input type="number" value={gradeForm.semester} onChange={e => setGradeForm(p => ({ ...p, semester: e.target.value }))} required className="h-9 text-sm border-gray-200 rounded-lg" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Grade *</Label>
              <Input value={gradeForm.grade} onChange={e => setGradeForm(p => ({ ...p, grade: e.target.value }))} placeholder="A, A+, B, B+, C, F..." required className="h-9 text-sm border-gray-200 rounded-lg" />
            </div>
            <div className="md:col-span-4">
              <Button type="submit" disabled={saving} className="text-white rounded-xl" style={{ backgroundColor: '#B00000' }}>
                {saving ? 'Saving...' : 'Save Grade'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardHeader className="pb-2"><CardTitle className="text-base font-semibold">Semester Summary (SGPA / CGPA)</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSummary} className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="col-span-2 space-y-1">
              <Label className="text-xs text-gray-600">Student *</Label>
              <select value={summaryForm.student_id} onChange={e => setSummaryForm(p => ({ ...p, student_id: e.target.value }))} required
                className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
                <option value="">Select...</option>
                {studentOpts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            {[
              { k: 'semester', label: 'Semester' },
              { k: 'sgpa', label: 'SGPA' },
              { k: 'cgpa', label: 'CGPA' },
              { k: 'total_credits', label: 'Credits' },
            ].map(({ k, label }) => (
              <div key={k} className="space-y-1">
                <Label className="text-xs text-gray-600">{label} *</Label>
                <Input type="number" step="0.01" value={summaryForm[k as keyof typeof summaryForm]}
                  onChange={e => setSummaryForm(p => ({ ...p, [k]: e.target.value }))}
                  required className="h-9 text-sm border-gray-200 rounded-lg" />
              </div>
            ))}
            <div className="col-span-2 md:col-span-5">
              <Button type="submit" className="text-white rounded-xl" style={{ backgroundColor: '#B00000' }}>Save Summary</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}