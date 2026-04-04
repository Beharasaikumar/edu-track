import { useEffect, useState } from 'react'
import { assignmentsApi } from '@/api/assignments'
import type { Assignment } from '@/types'
import { Skeleton } from '@/components/ui/skeleton'
import { ClipboardList } from 'lucide-react'

const statusStyle = {
  Pending: 'bg-red-100 text-red-700',
  Submitted: 'bg-gray-100 text-gray-600',
  Approved: 'bg-green-100 text-green-700',
}

export default function Assignments() {
  const [items, setItems] = useState<Assignment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    assignmentsApi.getAssignments()
      .then(setItems)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#B00000' }}>
          <ClipboardList size={18} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Assignments</h1>
          <p className="text-gray-500 text-sm">All assignments for your current semester</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">
            {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 text-gray-400">No assignments yet</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex-1 min-w-0 pr-4">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {item.title} ({item.type}) — {item.course_code} — {item.course_name}
                    <span className="text-gray-400 font-normal"> (Last date: {new Date(item.last_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })})</span>
                  </p>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full shrink-0 ${statusStyle[item.status]}`}>
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}