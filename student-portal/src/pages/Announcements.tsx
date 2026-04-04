import { useEffect, useState } from 'react'
import { announcementsApi } from '@/api/announcements'
import type { Announcement } from '@/types'
import { Skeleton } from '@/components/ui/skeleton'
import { Megaphone } from 'lucide-react'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  return `${days} days ago`
}

export default function Announcements() {
  const [items, setItems] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    announcementsApi.getAnnouncements()
      .then(setItems)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#B00000' }}>
          <Megaphone size={18} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Announcements</h1>
          <p className="text-gray-500 text-sm">Latest updates from your department</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-36 rounded-2xl" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-gray-400">No announcements yet</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-2 hover:border-red-200 transition-colors">
              {item.course_name && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: '#B00000' }}>
                  {item.course_code} — {item.course_name}
                </span>
              )}
              <p className="text-sm text-gray-700 leading-relaxed">{item.content}</p>
              <p className="text-xs text-gray-400">{timeAgo(item.created_at)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}