import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { applicationApi } from '../../services/api'
import type { Application } from '../../types'
import { StatusBadge } from '../../components/common/StatusBadge'
import ScoreBar from '../../components/common/ScoreBar'
import { formatDate, formatCurrency } from '../../utils/helpers'
import PageHeader from '../../components/common/PageHeader'

export default function SiswaDashboard() {
  const { user } = useAuth()
  const [applications, setApplications] = useState<Application[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    applicationApi.list()
      .then((res) => setApplications(res.data))
      .catch(console.error)
      .finally(() => setIsLoading(false))
  }, [])

  const hasActiveApp = applications.some((a) => a.status !== 'rejected')

  return (
    <div className="p-6">
      <PageHeader
        title={`Halo, ${user?.name} 👋`}
        subtitle="Pantau status pengajuan bantuan pendidikan Anda"
        action={
          !hasActiveApp && !isLoading ? (
            <Link
              to="/siswa/apply"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
            >
              + Buat Pengajuan
            </Link>
          ) : undefined
        }
      />

      {isLoading ? (
        <div className="text-center py-16 text-gray-400">Memuat data...</div>
      ) : applications.length === 0 ? (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-8 text-center">
          <p className="text-4xl mb-3">📝</p>
          <p className="text-gray-600 font-medium mb-2">Belum ada pengajuan</p>
          <p className="text-gray-400 text-sm mb-4">Buat pengajuan bantuan pendidikan untuk tahun ajaran ini</p>
          <Link
            to="/siswa/apply"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            + Buat Pengajuan Baru
          </Link>
        </div>
      ) : (
        <div className="space-y-4 max-w-2xl">
          {applications.map((app) => (
            <div key={app.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">Periode Pengajuan</p>
                  <p className="font-semibold text-gray-900">{app.period}</p>
                </div>
                <StatusBadge status={app.status} />
              </div>

              {app.assessment && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500 font-medium">Skor Kelayakan</p>
                    <span className="text-sm font-bold text-gray-900">{app.assessment.auto_score.toFixed(0)}/100</span>
                  </div>
                  <ScoreBar score={app.assessment.auto_score} showLabel={false} />
                </div>
              )}

              {app.profile && (
                <div className="grid grid-cols-2 gap-3 text-xs text-gray-500 mb-4">
                  <div>
                    <span className="block text-gray-400">Total Penghasilan</span>
                    <span className="font-medium text-gray-700">
                      {formatCurrency(app.profile.penghasilan_ayah + app.profile.penghasilan_ibu)}/bln
                    </span>
                  </div>
                  <div>
                    <span className="block text-gray-400">Jumlah Tanggungan</span>
                    <span className="font-medium text-gray-700">{app.profile.jumlah_tanggungan} orang</span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <p className="text-xs text-gray-400">
                  {app.submitted_at ? `Disubmit ${formatDate(app.submitted_at)}` : 'Belum disubmit'}
                </p>
                {app.status === 'draft' && (
                  <Link
                    to={`/siswa/apply/${app.id}`}
                    className="text-xs text-blue-600 hover:underline font-medium"
                  >
                    Lanjutkan →
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
