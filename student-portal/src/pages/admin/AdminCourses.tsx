import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import type { Course } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-react'

const EMPTY = { code: '', name: '', credits: '', faculty: '', semester: '', department: '', type: 'T', category: 'FC' }

export default function AdminCourses() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const load = () => { setLoading(true); adminApi.getCourses().then(setCourses).finally(() => setLoading(false)) }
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
    } catch { toast.error('Failed to create course') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id: number, code: string) => {
    if (!confirm(`Delete ${code}?`)) return
    try { await adminApi.deleteCourse(id); toast.success('Deleted'); load() }
    catch { toast.error('Failed to delete') }
  }

  const f = (k: keyof typeof form, label: string, required = false) => (
    <div className="space-y-1">
      <Label className="text-xs text-gray-600">{label}{required && ' *'}</Label>
      <Input value={form[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
        required={required} className="h-9 text-sm border-gray-200 rounded-lg" />
    </div>
  )

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Courses</h1>
          <p className="text-gray-500 text-sm mt-1">Manage all courses</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="text-white rounded-xl gap-2" style={{ backgroundColor: '#B00000' }}>
          <Plus size={16} />Add Course
        </Button>
      </div>

      {showForm && (
        <Card className="border-gray-200 shadow-none rounded-2xl">
          <CardHeader className="pb-2"><CardTitle className="text-base font-semibold">New Course</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {f('code', 'Course Code', true)}
              {f('name', 'Course Name', true)}
              {f('credits', 'Credits', true)}
              {f('faculty', 'Faculty', true)}
              {f('semester', 'Semester', true)}
              {f('department', 'Department', true)}
              {f('type', 'Type (T/TP/P)')}
              {f('category', 'Category (FC/PC)')}
              <div className="col-span-2 md:col-span-4 flex gap-3 pt-2">
                <Button type="submit" disabled={saving} className="text-white rounded-xl" style={{ backgroundColor: '#B00000' }}>
                  {saving ? 'Saving...' : 'Create Course'}
                </Button>
                <Button type="button" variant="outline" className="rounded-xl" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardContent className="p-4">
          {loading ? <div className="space-y-3">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-14" />)}</div> : (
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
                  <span className="col-span-2 text-sm text-gray-500">{c.department}</span>
                  <span className="col-span-1 text-sm text-gray-500 text-center">{c.semester}</span>
                  <span className="col-span-1 text-sm text-gray-500 text-center">{c.credits}</span>
                  <span className="col-span-1 text-sm text-gray-500 text-center">{c.type}</span>
                  <div className="col-span-1 flex justify-end">
                    <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50 h-8 w-8 p-0" onClick={() => handleDelete(c.id, c.code)}>
                      <Trash2 size={15} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}