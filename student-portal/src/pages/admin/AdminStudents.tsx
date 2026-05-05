import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import type { Student, Course } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { Plus, Trash2, Search, BookPlus, ChevronUp, Upload, Download } from 'lucide-react'

const EMPTY_FORM = {
  email: '', password: '', roll_number: '', name: '', department: '', year: '',
  semester: '', date_of_birth: '', gender: '', blood_group: '', mobile: '',
  address: '', program: '', batch: '', section: '', faculty_advisor: '',
}

export default function AdminStudents() {
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [departments, setDepartments] = useState<{ id: number; name: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [expandedStudent, setExpandedStudent] = useState<number | null>(null)
  const [enrollForm, setEnrollForm] = useState({ course_id: '', semester: '' })
  const [enrolling, setEnrolling] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([
      adminApi.getStudents(),
      adminApi.getCourses(),
      adminApi.getDepartments(),
    ]).then(([s, c, d]) => {
      setStudents(s)
      setCourses(c)
      setDepartments(d)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await adminApi.createStudent({ ...form, year: Number(form.year), semester: Number(form.semester) })
      toast.success('Student created successfully')
      setForm(EMPTY_FORM)
      setShowForm(false)
      load()
    } catch {
      toast.error('Failed to create student — email or roll number may already exist')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete ${name}? This will remove all their data.`)) return
    try {
      await adminApi.deleteStudent(id)
      toast.success('Student deleted')
      load()
    } catch {
      toast.error('Failed to delete student')
    }
  }

  const handleEnroll = async (e: React.FormEvent, studentId: number) => {
    e.preventDefault()
    if (!enrollForm.course_id || !enrollForm.semester) return
    setEnrolling(true)
    try {
      await adminApi.enrollStudent({
        student_id: studentId,
        course_id: Number(enrollForm.course_id),
        semester: Number(enrollForm.semester),
      })
      toast.success('Enrolled successfully')
      setEnrollForm({ course_id: '', semester: '' })
    } catch {
      toast.error('Failed to enroll — may already be enrolled')
    } finally {
      setEnrolling(false)
    }
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const result = await adminApi.importStudents(file)
      toast.success(`Imported ${result.created} students${result.failed > 0 ? `, ${result.failed} failed` : ''}`)
      if (result.errors?.length > 0) {
        result.errors.forEach((err: string) => toast.error(err, { duration: 6000 }))
      }
      load()
    } catch {
      toast.error('Failed to import file')
    }
    e.target.value = ''
  }

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll_number.toLowerCase().includes(search.toLowerCase())
  )

  const field = (key: keyof typeof EMPTY_FORM, label: string, type = 'text', required = false) => (
    <div className="space-y-1">
      <Label className="text-xs text-gray-600">{label}{required && ' *'}</Label>
      {key === 'department' ? (
        <select
          value={form[key]}
          onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
          required={required}
          className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white"
        >
          <option value="">Select department...</option>
          {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
        </select>
      ) : (
        <Input
          type={type}
          value={form[key]}
          onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
          required={required}
          className="h-9 text-sm border-gray-200 rounded-lg"
        />
      )}
    </div>
  )

  const templateUrl = '/student_import_template.xlsx'

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Students</h1>
          <p className="text-gray-500 text-sm mt-1">Manage students and course enrollments</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            className="rounded-xl gap-2 border-gray-200 text-gray-600"
            onClick={() => window.open(templateUrl, '_blank')}
          >
            <Download size={15} />
            Download Template
          </Button>
          <label
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl cursor-pointer text-white"
            style={{ backgroundColor: '#8B0000' }}
          >
            <Upload size={15} />
            Import Excel
            <input
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={handleImport}
            />
          </label>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="text-white rounded-xl gap-2"
            style={{ backgroundColor: '#B00000' }}
          >
            <Plus size={16} />
            Add Student
          </Button>
        </div>
      </div>

      {showForm && (
        <Card className="border-gray-200 shadow-none rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-gray-800">New Student</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {field('name', 'Full Name', 'text', true)}
              {field('email', 'Email', 'email', true)}
              {field('password', 'Password', 'password', true)}
              {field('roll_number', 'Roll Number', 'text', true)}
              {field('department', 'Department', 'text', true)}
              {field('program', 'Program')}
              {field('year', 'Year', 'number', true)}
              {field('semester', 'Semester', 'number', true)}
              {field('batch', 'Batch')}
              {field('section', 'Section')}
              {field('faculty_advisor', 'Faculty Advisor')}
              {field('date_of_birth', 'Date of Birth', 'date')}
              {field('gender', 'Gender')}
              {field('blood_group', 'Blood Group')}
              {field('mobile', 'Mobile')}
              {field('address', 'Address')}
              <div className="col-span-2 md:col-span-3 flex gap-3 pt-2">
                <Button
                  type="submit"
                  disabled={saving}
                  className="text-white rounded-xl"
                  style={{ backgroundColor: '#B00000' }}
                >
                  {saving ? 'Saving...' : 'Create Student'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-xl"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardContent className="p-4">
          <div className="relative mb-4">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search by name or roll number..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 border-gray-200 rounded-xl"
            />
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              <div className="grid grid-cols-12 pb-2 text-xs font-semibold text-gray-400 uppercase tracking-wide px-2">
                <span className="col-span-3">Name</span>
                <span className="col-span-2">Roll No</span>
                <span className="col-span-3">Department</span>
                <span className="col-span-1 text-center">Year</span>
                <span className="col-span-1 text-center">Sem</span>
                <span className="col-span-2 text-right">Actions</span>
              </div>

              {filtered.map((s) => (
                <div key={s.id}>
                  <div className="grid grid-cols-12 py-3 items-center px-2">
                    <span className="col-span-3 text-sm font-medium text-gray-800">{s.name}</span>
                    <span className="col-span-2 text-sm text-gray-500">{s.roll_number}</span>
                    <span className="col-span-3 text-sm text-gray-500 truncate">{s.department}</span>
                    <span className="col-span-1 text-sm text-gray-500 text-center">{s.year}</span>
                    <span className="col-span-1 text-sm text-gray-500 text-center">{s.semester}</span>
                    <div className="col-span-2 flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        style={{ color: '#B00000' }}
                        title="Enroll in course"
                        onClick={() => setExpandedStudent(expandedStudent === s.id ? null : s.id)}
                      >
                        {expandedStudent === s.id ? <ChevronUp size={15} /> : <BookPlus size={15} />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                        onClick={() => handleDelete(s.id, s.name)}
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  </div>

                  {expandedStudent === s.id && (
                    <div className="mx-2 mb-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
                      <p className="text-xs font-semibold text-gray-600 mb-3 uppercase tracking-wide">
                        Enroll {s.name} in a course
                      </p>
                      <form onSubmit={e => handleEnroll(e, s.id)} className="flex gap-3 items-end flex-wrap">
                        <div className="space-y-1 flex-1 min-w-48">
                          <Label className="text-xs text-gray-600">Course *</Label>
                          <select
                            value={enrollForm.course_id}
                            onChange={e => setEnrollForm(p => ({ ...p, course_id: e.target.value }))}
                            required
                            className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white"
                          >
                            <option value="">Select course...</option>
                            {courses.map(c => (
                              <option key={c.id} value={String(c.id)}>
                                {c.code} — {c.name} (Sem {c.semester})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1 w-28">
                          <Label className="text-xs text-gray-600">Semester *</Label>
                          <Input
                            type="number"
                            value={enrollForm.semester}
                            onChange={e => setEnrollForm(p => ({ ...p, semester: e.target.value }))}
                            required
                            className="h-9 text-sm border-gray-200 rounded-lg"
                            placeholder={String(s.semester)}
                          />
                        </div>
                        <Button
                          type="submit"
                          disabled={enrolling}
                          className="text-white rounded-xl h-9"
                          style={{ backgroundColor: '#B00000' }}
                        >
                          {enrolling ? 'Enrolling...' : 'Enroll'}
                        </Button>
                      </form>
                    </div>
                  )}
                </div>
              ))}

              {filtered.length === 0 && (
                <p className="text-center py-10 text-gray-400 text-sm">No students found</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}