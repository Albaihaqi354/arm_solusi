import { useNavigate } from 'react-router-dom'
import type { Application } from '../../types'
import { StatusBadge, CategoryBadge } from './StatusBadge'
import ScoreBar from './ScoreBar'
import { formatDate, formatCurrency } from '../../utils/helpers'

interface ApplicationTableProps {
  applications: Application[]
  actionColumn?: (app: Application) => React.ReactNode
  detailPath: (app: Application) => string
  isLoading?: boolean
}

export default function ApplicationTable({
  applications,
  actionColumn,
  detailPath,
  isLoading,
}: ApplicationTableProps) {
  const navigate = useNavigate()

  if (isLoading) {
    return <div className="text-center py-16 text-gray-400">Memuat data...</div>
  }

  if (applications.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p className="text-4xl mb-3">📭</p>
        <p>Tidak ada data pengajuan</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Siswa</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Periode</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Skor</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Penghasilan</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Diajukan</th>
            {actionColumn && <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Aksi</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {applications.map((app) => (
            <tr
              key={app.id}
              className="hover:bg-gray-50 cursor-pointer transition-colors"
              onClick={() => navigate(detailPath(app))}
            >
              <td className="py-3 px-4">
                <p className="font-medium text-gray-900">{app.student?.name ?? '—'}</p>
                <p className="text-xs text-gray-400">{app.student?.email}</p>
              </td>
              <td className="py-3 px-4 text-gray-600">{app.period}</td>
              <td className="py-3 px-4">
                <StatusBadge status={app.status} />
              </td>
              <td className="py-3 px-4 w-36">
                {app.assessment ? (
                  <div>
                    <div className="flex items-center gap-1 mb-1">
                      <span className="font-semibold text-gray-900 text-xs">{app.assessment.auto_score.toFixed(0)}</span>
                      <CategoryBadge category={app.assessment.auto_category} />
                    </div>
                    <ScoreBar score={app.assessment.auto_score} showLabel={false} />
                  </div>
                ) : '—'}
              </td>
              <td className="py-3 px-4 text-gray-600">
                {app.profile
                  ? formatCurrency(app.profile.penghasilan_ayah + app.profile.penghasilan_ibu)
                  : '—'}
              </td>
              <td className="py-3 px-4 text-gray-400 text-xs">
                {app.submitted_at ? formatDate(app.submitted_at) : 'Belum disubmit'}
              </td>
              {actionColumn && (
                <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                  {actionColumn(app)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
