import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import type { Course } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Plus, Trash2, Upload, Download, Pencil, X, Check } from 'lucide-react'

interface AcademicYear { id: number; year: string; is_current: boolean }
interface ExamSchedule {
  id: number
  exam_name: string
  exam_type: string
  course_id: number | null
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

const EXAM_TYPES = ['Sessional', 'Mid Semester', 'End Semester', 'Quiz', 'Practical']

const typeColor: Record<string, string> = {
  'Sessional': 'bg-blue-100 text-blue-700',
  'Mid Semester': 'bg-amber-100 text-amber-700',
  'End Semester': 'bg-red-100 text-red-700',
  'Quiz': 'bg-purple-100 text-purple-700',
  'Practical': 'bg-green-100 text-green-700',
}

const EMPTY_FORM = {
  exam_name: '', exam_type: 'Sessional', course_id: '',
  department: '', semester: '', academic_year: '', batch: '',
  section: '', exam_date: '', start_time: '', end_time: '',
  venue: '', notes: '',
}

export default function AdminExamSchedule() {
  const [schedules, setSchedules] = useState<ExamSchedule[]>([])
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [departments, setDepartments] = useState<{ id: number; name: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState(EMPTY_FORM)
  const [newYear, setNewYear] = useState('')
  const [showYearForm, setShowYearForm] = useState(false)
  const [filterDept, setFilterDept] = useState('')
  const [filterSem, setFilterSem] = useState('')
  const [filterYear, setFilterYear] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const params: Record<string, string> = {}
      if (filterDept) params.department = filterDept
      if (filterSem) params.semester = filterSem
      if (filterYear) params.academic_year = filterYear
      const [s, y, c, d] = await Promise.all([
        adminApi.getExamSchedules(params),
        adminApi.getAcademicYears(),
        adminApi.getCourses(),
        adminApi.getDepartments(),
      ])
      setSchedules(s)
      setAcademicYears(y)
      setCourses(c)
      setDepartments(d)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [filterDept, filterSem, filterYear])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await adminApi.createExamSchedule({
        ...form,
        course_id: form.course_id ? Number(form.course_id) : null,
        semester: Number(form.semester),
      })
      toast.success('Exam schedule created')
      setForm(EMPTY_FORM)
      setShowForm(false)
      load()
    } catch {
      toast.error('Failed to create exam schedule')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (s: ExamSchedule) => {
    setEditingId(s.id)
    setEditForm({
      exam_name: s.exam_name,
      exam_type: s.exam_type,
      course_id: s.course_id ? String(s.course_id) : '',
      department: s.department,
      semester: String(s.semester),
      academic_year: s.academic_year,
      batch: s.batch ?? '',
      section: s.section ?? '',
      exam_date: s.exam_date?.slice(0, 10) ?? '',
      start_time: s.start_time?.slice(0, 5) ?? '',
      end_time: s.end_time?.slice(0, 5) ?? '',
      venue: s.venue ?? '',
      notes: s.notes ?? '',
    })
  }

  const handleUpdate = async (id: number) => {
    try {
      await adminApi.updateExamSchedule(id, {
        ...editForm,
        course_id: editForm.course_id ? Number(editForm.course_id) : null,
        semester: Number(editForm.semester),
      })
      toast.success('Updated')
      setEditingId(null)
      load()
    } catch {
      toast.error('Failed to update')
    }
  }

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return
    try {
      await adminApi.deleteExamSchedule(id)
      toast.success('Deleted')
      load()
    } catch {
      toast.error('Failed to delete')
    }
  }

  const handleAddYear = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await adminApi.createAcademicYear({ year: newYear, is_current: academicYears.length === 0 })
      toast.success('Academic year added')
      setNewYear('')
      setShowYearForm(false)
      load()
    } catch {
      toast.error('Failed to add year — may already exist')
    }
  }

  const handleSetCurrent = async (id: number) => {
    try {
      await adminApi.setCurrentYear(id)
      toast.success('Current year updated')
      load()
    } catch {
      toast.error('Failed to update')
    }
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const result = await adminApi.importExamSchedules(file)
      toast.success(`Imported ${result.created} schedules${result.failed > 0 ? `, ${result.failed} failed` : ''}`)
      if (result.errors?.length > 0) {
        result.errors.forEach((err: string) => toast.error(err, { duration: 6000 }))
      }
      load()
    } catch {
      toast.error('Failed to import file')
    }
    e.target.value = ''
  }

  const currentYear = academicYears.find(y => y.is_current)

  const FormFields = ({ f, setF }: { f: typeof EMPTY_FORM; setF: (v: typeof EMPTY_FORM) => void }) => (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      <div className="col-span-2 md:col-span-3 space-y-1">
        <Label className="text-xs text-gray-600">Exam Name *</Label>
        <Input value={f.exam_name} onChange={e => setF({ ...f, exam_name: e.target.value })} required className="h-9 text-sm border-gray-200 rounded-lg" />
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-gray-600">Exam Type *</Label>
        <select value={f.exam_type} onChange={e => setF({ ...f, exam_type: e.target.value })} className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
          {EXAM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-gray-600">Course (optional)</Label>
        <select value={f.course_id} onChange={e => setF({ ...f, course_id: e.target.value })} className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
          <option value="">No specific course</option>
          {courses.map(c => <option key={c.id} value={String(c.id)}>{c.code} — {c.name}</option>)}
        </select>
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-gray-600">Department *</Label>
        <select value={f.department} onChange={e => setF({ ...f, department: e.target.value })} required className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
          <option value="">Select department...</option>
          {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
        </select>
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-gray-600">Semester *</Label>
        <select value={f.semester} onChange={e => setF({ ...f, semester: e.target.value })} required className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
          <option value="">Select...</option>
          {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-gray-600">Academic Year *</Label>
        <select value={f.academic_year} onChange={e => setF({ ...f, academic_year: e.target.value })} required className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
          <option value="">Select year...</option>
          {academicYears.map(y => <option key={y.id} value={y.year}>{y.year}{y.is_current ? ' (current)' : ''}</option>)}
        </select>
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-gray-600">Batch (optional)</Label>
        <Input value={f.batch} onChange={e => setF({ ...f, batch: e.target.value })} placeholder="e.g. 2021-2025" className="h-9 text-sm border-gray-200 rounded-lg" />
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-gray-600">Section (optional)</Label>
        <Input value={f.section} onChange={e => setF({ ...f, section: e.target.value })} placeholder="e.g. A, B" className="h-9 text-sm border-gray-200 rounded-lg" />
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-gray-600">Exam Date *</Label>
        <Input type="date" value={f.exam_date} onChange={e => setF({ ...f, exam_date: e.target.value })} required className="h-9 text-sm border-gray-200 rounded-lg" />
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-gray-600">Start Time *</Label>
        <Input type="time" value={f.start_time} onChange={e => setF({ ...f, start_time: e.target.value })} required className="h-9 text-sm border-gray-200 rounded-lg" />
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-gray-600">End Time *</Label>
        <Input type="time" value={f.end_time} onChange={e => setF({ ...f, end_time: e.target.value })} required className="h-9 text-sm border-gray-200 rounded-lg" />
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-gray-600">Venue</Label>
        <Input value={f.venue} onChange={e => setF({ ...f, venue: e.target.value })} placeholder="e.g. Block A - Room 101" className="h-9 text-sm border-gray-200 rounded-lg" />
      </div>
      <div className="col-span-2 md:col-span-3 space-y-1">
        <Label className="text-xs text-gray-600">Notes</Label>
        <Input value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} placeholder="Additional info..." className="h-9 text-sm border-gray-200 rounded-lg" />
      </div>
    </div>
  )

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Exam Schedule</h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage exam timetables by department, semester, batch and section
            {currentYear && <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: '#B00000' }}>Current: {currentYear.year}</span>}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" className="rounded-xl gap-2 border-gray-200 text-gray-600"
            onClick={() => window.open('/exam_schedule_template.xlsx', '_blank')}>
            <Download size={15} />
            Download Template
          </Button>
          <label className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl cursor-pointer text-white" style={{ backgroundColor: '#8B0000' }}>
            <Upload size={15} />
            Import Excel
            <input type="file" accept=".xlsx,.xls" className="hidden" onChange={handleImport} />
          </label>
          <Button onClick={() => setShowForm(!showForm)} className="text-white rounded-xl gap-2" style={{ backgroundColor: '#B00000' }}>
            <Plus size={16} />
            Add Exam
          </Button>
        </div>
      </div>

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold text-gray-800">Academic Years</CardTitle>
            <Button variant="outline" size="sm" className="rounded-lg gap-1 h-8 text-xs border-gray-200"
              onClick={() => setShowYearForm(!showYearForm)}>
              <Plus size={13} />
              Add Year
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {showYearForm && (
            <form onSubmit={handleAddYear} className="flex gap-3 mb-4">
              <Input
                value={newYear}
                onChange={e => setNewYear(e.target.value)}
                placeholder="e.g. 2024-2025"
                required
                className="h-9 text-sm border-gray-200 rounded-lg max-w-48"
              />
              <Button type="submit" className="text-white rounded-lg h-9 text-sm" style={{ backgroundColor: '#B00000' }}>Add</Button>
              <Button type="button" variant="outline" className="rounded-lg h-9 text-sm" onClick={() => setShowYearForm(false)}>Cancel</Button>
            </form>
          )}
          <div className="flex gap-2 flex-wrap">
            {academicYears.map(y => (
              <div key={y.id} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm ${y.is_current ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-gray-50'}`}>
                <span className={`font-medium ${y.is_current ? 'text-red-700' : 'text-gray-700'}`}>{y.year}</span>
                {y.is_current && <span className="text-xs text-red-500">current</span>}
                {!y.is_current && (
                  <button onClick={() => handleSetCurrent(y.id)} className="text-xs text-gray-400 hover:text-red-600 transition-colors">
                    set current
                  </button>
                )}
                <button onClick={async () => { await adminApi.deleteAcademicYear(y.id); load() }} className="text-gray-300 hover:text-red-500 transition-colors">
                  <X size={13} />
                </button>
              </div>
            ))}
            {academicYears.length === 0 && <p className="text-sm text-gray-400">No academic years added yet</p>}
          </div>
        </CardContent>
      </Card>

      {showForm && (
        <Card className="border-gray-200 shadow-none rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-gray-800">New Exam Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <FormFields f={form} setF={setForm} />
              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={saving} className="text-white rounded-xl" style={{ backgroundColor: '#B00000' }}>
                  {saving ? 'Saving...' : 'Create Schedule'}
                </Button>
                <Button type="button" variant="outline" className="rounded-xl" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-gray-800">Filter Schedules</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Department</Label>
              <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
                <option value="">All departments</option>
                {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Semester</Label>
              <select value={filterSem} onChange={e => setFilterSem(e.target.value)} className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
                <option value="">All semesters</option>
                {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Academic Year</Label>
              <select value={filterYear} onChange={e => setFilterYear(e.target.value)} className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
                <option value="">All years</option>
                {academicYears.map(y => <option key={y.id} value={y.year}>{y.year}</option>)}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-gray-800">
            Exam Schedules ({schedules.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
            </div>
          ) : schedules.length === 0 ? (
            <p className="text-center py-10 text-gray-400 text-sm">No exam schedules found</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {schedules.map(s => (
                <div key={s.id}>
                  {editingId === s.id ? (
                    <div className="py-4 space-y-4">
                      <FormFields f={editForm} setF={setEditForm} />
                      <div className="flex gap-2">
                        <Button size="sm" className="text-white rounded-lg h-8" style={{ backgroundColor: '#B00000' }}
                          onClick={() => handleUpdate(s.id)}>
                          <Check size={14} className="mr-1" /> Save
                        </Button>
                        <Button size="sm" variant="outline" className="rounded-lg h-8" onClick={() => setEditingId(null)}>
                          <X size={14} className="mr-1" /> Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="py-4 flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-sm font-semibold text-gray-800">{s.exam_name}</span>
                          <Badge className={`text-xs px-2 py-0.5 rounded-md ${typeColor[s.exam_type] ?? 'bg-gray-100 text-gray-600'}`}>
                            {s.exam_type}
                          </Badge>
                          {s.batch && <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md">{s.batch}</span>}
                          {s.section && <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md">Section {s.section}</span>}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                          {s.course_code && <span>{s.course_code} — {s.course_name}</span>}
                          <span>{s.department} · Sem {s.semester}</span>
                          <span>{new Date(s.exam_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                          <span>{s.start_time?.slice(0,5)} – {s.end_time?.slice(0,5)}</span>
                          {s.venue && <span>{s.venue}</span>}
                          {s.notes && <span className="text-gray-400 italic">{s.notes}</span>}
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-gray-400 hover:text-gray-700"
                          onClick={() => handleEdit(s)}>
                          <Pencil size={14} />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-400 hover:text-red-600 hover:bg-red-50"
                          onClick={() => handleDelete(s.id, s.exam_name)}>
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}