import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import type { Course } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

export default function AdminAssignments() {
  const [courses, setCourses] = useState<Course[]>([])
  const [form, setForm] = useState({ course_id: '', title: '', type: 'Online', last_date: '', semester: '', department: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => { adminApi.getCourses().then(setCourses) }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await adminApi.createAssignment({
        ...form,
        course_id: Number(form.course_id),
        semester: Number(form.semester),
      })
      toast.success('Assignment created and assigned to students')
      setForm({ course_id: '', title: '', type: 'Online', last_date: '', semester: '', department: '' })
    } catch { toast.error('Failed to create assignment') }
    finally { setSaving(false) }
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Assignments</h1>
        <p className="text-gray-500 text-sm mt-1">Create assignments — automatically assigned to all students in the department and semester</p>
      </div>

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardHeader className="pb-2"><CardTitle className="text-base font-semibold">New Assignment</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="col-span-3 space-y-1">
              <Label className="text-xs text-gray-600">Title *</Label>
              <Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required className="h-9 text-sm border-gray-200 rounded-lg" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Course *</Label>
              <select value={form.course_id} onChange={e => setForm(p => ({ ...p, course_id: e.target.value }))} required
                className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
                <option value="">Select course...</option>
                {courses.map(c => <option key={c.id} value={String(c.id)}>{c.code} — {c.name}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Type *</Label>
              <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
                className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Last Date *</Label>
              <Input type="date" value={form.last_date} onChange={e => setForm(p => ({ ...p, last_date: e.target.value }))} required className="h-9 text-sm border-gray-200 rounded-lg" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Semester *</Label>
              <Input type="number" value={form.semester} onChange={e => setForm(p => ({ ...p, semester: e.target.value }))} required className="h-9 text-sm border-gray-200 rounded-lg" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Department *</Label>
              <Input value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))} required className="h-9 text-sm border-gray-200 rounded-lg" />
            </div>
            <div className="col-span-3">
              <Button type="submit" disabled={saving} className="text-white rounded-xl" style={{ backgroundColor: '#B00000' }}>
                {saving ? 'Creating...' : 'Create Assignment'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}