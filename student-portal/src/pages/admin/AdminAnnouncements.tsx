import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import type { Course } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { Trash2 } from 'lucide-react'

interface Announcement { id: number; title: string; content: string; created_at: string; course_name: string | null }

export default function AdminAnnouncements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [form, setForm] = useState({ title: '', content: '', course_id: '', department: '' })
  const [saving, setSaving] = useState(false)

  const load = () => {
    adminApi.getCourses().then(setCourses)
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await adminApi.createAnnouncement({
        ...form,
        course_id: form.course_id ? Number(form.course_id) : null,
      })
      toast.success('Announcement posted')
      setForm({ title: '', content: '', course_id: '', department: '' })
    } catch { toast.error('Failed to post announcement') }
    finally { setSaving(false) }
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
        <p className="text-gray-500 text-sm mt-1">Post announcements to students</p>
      </div>

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardHeader className="pb-2"><CardTitle className="text-base font-semibold">New Announcement</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs text-gray-600">Title *</Label>
                <Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required className="h-9 text-sm border-gray-200 rounded-lg" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-gray-600">Department (leave empty for all)</Label>
                <Input value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))} className="h-9 text-sm border-gray-200 rounded-lg" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-gray-600">Course (optional)</Label>
                <select value={form.course_id} onChange={e => setForm(p => ({ ...p, course_id: e.target.value }))}
                  className="w-full h-9 text-sm border border-gray-200 rounded-lg px-3 bg-white">
                  <option value="">No specific course</option>
                  {courses.map(c => <option key={c.id} value={String(c.id)}>{c.code} — {c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-gray-600">Content *</Label>
              <textarea value={form.content} onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                required rows={4} className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-red-300" />
            </div>
            <Button type="submit" disabled={saving} className="text-white rounded-xl" style={{ backgroundColor: '#B00000' }}>
              {saving ? 'Posting...' : 'Post Announcement'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}