import { useEffect, useState } from 'react'
import { resultsApi } from '@/api/results'
import type { Grade, SessionalGrade, SemesterSummary } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

export default function Results() {
  const [grades, setGrades] = useState<Grade[]>([])
  const [sessional, setSessional] = useState<SessionalGrade[]>([])
  const [summary, setSummary] = useState<SemesterSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [activeSem, setActiveSem] = useState<number | null>(null)

  useEffect(() => {
    resultsApi.getResults().then((data) => {
      setGrades(data.grades)
      setSessional(data.sessional)
      setSummary(data.summary)
      if (data.summary.length > 0) setActiveSem(data.summary[0].semester)
    }).finally(() => setLoading(false))
  }, [])

  const currentSummary = summary.find(s => s.semester === activeSem)
  const currentGrades = grades.filter(g => g.semester === activeSem)
  const currentSessional = sessional.filter(s => s.semester === activeSem)

  const semCourses = [...new Set(currentSessional.map(s => s.course_code))]

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Academic Track</h1>
        <p className="text-gray-500 text-sm mt-1">Semester end grades and sessional marks</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {[...summary].reverse().map(s => (
          <Button key={s.semester} size="sm"
            onClick={() => setActiveSem(s.semester)}
            className={`rounded-lg h-9 px-4 ${activeSem === s.semester ? 'text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            style={activeSem === s.semester ? { backgroundColor: '#B00000' } : {}}
          >
            Semester {s.semester}
          </Button>
        ))}
      </div>

      {currentGrades.length > 0 && (
        <Card className="border-gray-200 shadow-none rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-gray-800">Semester End Grades</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-40 w-full" /> : (
              <>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4 text-xs text-amber-800 leading-relaxed">
                  The results published are provisional. Any discrepancies or grievances must be brought to the notice of the University within 30 working days from the date of publication of the examination results.
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Subject</th>
                        <th className="text-center py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {currentGrades.map(g => (
                        <tr key={g.course_code} className="hover:bg-gray-50">
                          <td className="py-3 px-3 text-gray-800">{g.course_name}</td>
                          <td className="py-3 px-3 text-center font-semibold text-gray-900">{g.grade}</td>
                        </tr>
                      ))}
                    </tbody>
                    {currentSummary && (
                      <tfoot>
                        <tr className="border-t-2 border-gray-200 bg-gray-50">
                          <td className="py-3 px-3 text-right font-semibold text-gray-700">SGPA: {Number(currentSummary.sgpa).toFixed(2)}</td>
                          <td className="py-3 px-3 text-center font-semibold text-gray-700">CGPA: {Number(currentSummary.cgpa).toFixed(2)}</td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {currentSessional.length > 0 && (
        <Card className="border-gray-200 shadow-none rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-gray-800">Sessional Grades</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? <Skeleton className="h-40 w-full" /> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Course Code</th>
                      <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Course Title</th>
                      <th className="text-center py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Type</th>
                      <th className="text-center py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</th>
                      <th className="text-center py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide" colSpan={4}>Sessional I</th>
                      <th className="text-center py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wide" colSpan={4}>Sessional II</th>
                    </tr>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th colSpan={4} />
                      {['Marks','Grade','Month','Year','Marks','Grade','Month','Year'].map((h, i) => (
                        <th key={i} className="text-center py-2 px-2 text-xs text-gray-400 font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {semCourses.map(code => {
                      const s1 = currentSessional.find(s => s.course_code === code && s.sessional_number === 1)
                      const s2 = currentSessional.find(s => s.course_code === code && s.sessional_number === 2)
                      const base = s1 ?? s2
                      return (
                        <tr key={code} className="hover:bg-gray-50">
                          <td className="py-3 px-3 text-gray-800 font-medium">{code}</td>
                          <td className="py-3 px-3 text-gray-700">{base?.course_name}</td>
                          <td className="py-3 px-3 text-center text-gray-500">{base?.type}</td>
                          <td className="py-3 px-3 text-center text-gray-500">{base?.category}</td>
                          <td className="py-2 px-2 text-center text-gray-700">{s1?.marks ?? '—'}</td>
                          <td className="py-2 px-2 text-center text-gray-700">{s1?.grade ?? '—'}</td>
                          <td className="py-2 px-2 text-center text-gray-500">{s1?.month ?? '—'}</td>
                          <td className="py-2 px-2 text-center text-gray-500">{s1?.year ?? '—'}</td>
                          <td className="py-2 px-2 text-center text-gray-700">{s2?.marks ?? '—'}</td>
                          <td className="py-2 px-2 text-center text-gray-700">{s2?.grade ?? '—'}</td>
                          <td className="py-2 px-2 text-center text-gray-500">{s2?.month ?? '—'}</td>
                          <td className="py-2 px-2 text-center text-gray-500">{s2?.year ?? '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {!loading && currentGrades.length === 0 && currentSessional.length === 0 && (
        <div className="text-center py-20 text-gray-400">No results available for this semester</div>
      )}
    </div>
  )
}