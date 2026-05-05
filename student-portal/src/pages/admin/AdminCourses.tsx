import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import type { Course } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { Plus, Trash2, Upload, Download } from 'lucide-react'

const EMPTY = { code: '', name: '', credits: '', faculty: '', semester: '', department: '', type: 'T', category: 'FC' }

export default function AdminCourses() {
  const [courses, setCourses] = useState<Course[]>([])
  const [departments, setDepartments] = useState<{ id: number; name: string }[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([adminApi.getCourses(), adminApi.getDepartments()])
      .then(([c, d]) => { setCourses(c); setDepartments(d) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await adminApi.createCourse({ ...form, credits: Number(form.credits), semester: Number(form.semester) })
      toast.success('Course created')
      setForm(EMPTY)
      setShowForm(false)
      load()
    } catch {
      toast.error('Failed to create course — code may already exist')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number, code: string) => {
    if (!confirm(`Delete ${code}?`)) return
    try {
      await adminApi.deleteCourse(id)
      toast.success('Deleted')
      load()
    } catch {
      toast.error('Failed to delete')
    }
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const result = await adminApi.importCourses(file)
      toast.success(`Imported ${result.created} courses${result.failed > 0 ? `, ${result.failed} failed` : ''}`)
      if (result.errors?.length > 0) {
        result.errors.forEach((err: string) => toast.error(err, { duration: 6000 }))
      }
      load()
    } catch {
      toast.error('Failed to import file')
    }
    e.target.value = ''
  }

  const field = (k: keyof typeof EMPTY, label: string, required = false) => (
    <div className="space-y-1">
      <Label className="text-xs text-gray-600">{label}{required && ' *'}</Label>
      {k === 'department' ? (
        <select
          value={form[k]}
          onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
          required={required}
          className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white"
        >
          <option value="">Select department...</option>
          {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
        </select>
      ) : k === 'type' ? (
        <select
          value={form[k]}
          onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
          className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white"
        >
          <option value="T">T — Theory</option>
          <option value="TP">TP — Theory + Practical</option>
          <option value="P">P — Practical</option>
        </select>
      ) : k === 'category' ? (
        <select
          value={form[k]}
          onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
          className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white"
        >
          <option value="FC">FC — Foundation Core</option>
          <option value="PC">PC — Programme Core</option>
        </select>
      ) : (
        <Input
          value={form[k]}
          onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
          required={required}
          className="h-9 text-sm border-gray-200 rounded-lg"
        />
      )}
    </div>
  )

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Courses</h1>
          <p className="text-gray-500 text-sm mt-1">Manage all courses</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            className="rounded-xl gap-2 border-gray-200 text-gray-600"
            onClick={() => window.open('/course_import_template.xlsx', '_blank')}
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
            <input type="file" accept=".xlsx,.xls" className="hidden" onChange={handleImport} />
          </label>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="text-white rounded-xl gap-2"
            style={{ backgroundColor: '#B00000' }}
          >
            <Plus size={16} />
            Add Course
          </Button>
        </div>
      </div>

      {showForm && (
        <Card className="border-gray-200 shadow-none rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">New Course</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {field('code', 'Course Code', true)}
              {field('name', 'Course Name', true)}
              {field('credits', 'Credits', true)}
              {field('faculty', 'Faculty', true)}
              {field('semester', 'Semester', true)}
              {field('department', 'Department', true)}
              {field('type', 'Type')}
              {field('category', 'Category')}
              <div className="col-span-2 md:col-span-4 flex gap-3 pt-2">
                <Button type="submit" disabled={saving} className="text-white rounded-xl" style={{ backgroundColor: '#B00000' }}>
                  {saving ? 'Saving...' : 'Create Course'}
                </Button>
                <Button type="button" variant="outline" className="rounded-xl" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardContent className="p-4">
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14" />)}
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              <div className="grid grid-cols-12 pb-2 text-xs font-semibold text-gray-400 uppercase tracking-wide px-2">
                <span className="col-span-2">Code</span>
                <span className="col-span-4">Name</span>
                <span className="col-span-2">Department</span>
                <span className="col-span-1 text-center">Sem</span>
                <span className="col-span-1 text-center">Credits</span>
                <span className="col-span-1 text-center">Type</span>
                <span className="col-span-1 text-right">Del</span>
              </div>
              {courses.map(c => (
                <div key={c.id} className="grid grid-cols-12 py-3 items-center px-2">
                  <span className="col-span-2 text-sm font-medium text-gray-800">{c.code}</span>
                  <span className="col-span-4 text-sm text-gray-700">{c.name}</span>
                  <span className="col-span-2 text-sm text-gray-500 truncate">{c.department}</span>
                  <span className="col-span-1 text-sm text-gray-500 text-center">{c.semester}</span>
                  <span className="col-span-1 text-sm text-gray-500 text-center">{c.credits}</span>
                  <span className="col-span-1 text-sm text-gray-500 text-center">{c.type}</span>
                  <div className="col-span-1 flex justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:bg-red-50 h-8 w-8 p-0"
                      onClick={() => handleDelete(c.id, c.code)}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </div>
                </div>
              ))}
              {courses.length === 0 && (
                <p className="text-center py-10 text-gray-400 text-sm">No courses yet</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}