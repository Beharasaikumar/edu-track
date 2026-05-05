import { useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from 'sonner'
import { Plus, Trash2 } from 'lucide-react'

interface Department { id: number; name: string }

export default function AdminDepartments() {
  const [departments, setDepartments] = useState<Department[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    adminApi.getDepartments().then(setDepartments).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await adminApi.createDepartment({ name })
      toast.success('Department added')
      setName('')
      load()
    } catch {
      toast.error('Failed to add department — it may already exist')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"? This won't delete students or courses in this department.`)) return
    try {
      await adminApi.deleteDepartment(id)
      toast.success('Deleted')
      load()
    } catch {
      toast.error('Failed to delete')
    }
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Departments</h1>
        <p className="text-gray-500 text-sm mt-1">Manage academic departments</p>
      </div>

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-gray-800">Add Department</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex gap-3 items-end">
            <div className="flex-1 space-y-1">
              <Label className="text-xs text-gray-600">Department Name *</Label>
              <Input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Computer Science and Engineering"
                required
                className="h-9 text-sm border-gray-200 rounded-lg"
              />
            </div>
            <Button
              type="submit"
              disabled={saving}
              className="text-white rounded-xl gap-2 h-9"
              style={{ backgroundColor: '#B00000' }}
            >
              <Plus size={15} />
              {saving ? 'Adding...' : 'Add'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-gray-200 shadow-none rounded-2xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold text-gray-800">
            All Departments ({departments.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}
            </div>
          ) : departments.length === 0 ? (
            <p className="text-center py-10 text-gray-400 text-sm">No departments added yet</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {departments.map((d) => (
                <div key={d.id} className="flex items-center justify-between py-3 px-2">
                  <span className="text-sm font-medium text-gray-800">{d.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                    onClick={() => handleDelete(d.id, d.name)}
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}