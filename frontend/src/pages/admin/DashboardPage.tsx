import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { dashboardApi } from '../../services/api'
import type { DashboardStats, Application } from '../../types'
import { StatusBadge, CategoryBadge } from '../../components/common/StatusBadge'
import ScoreBar from '../../components/common/ScoreBar'
import { formatCurrency, formatDate } from '../../utils/helpers'
import PageHeader from '../../components/common/PageHeader'

interface StatCardProps {
  label: string
  value: number
  color: string
  icon: string
  to?: string
}

function StatCard({ label, value, color, icon, to }: StatCardProps) {
  const inner = (
    <div className={`bg-white rounded-xl border shadow-sm p-5 hover:shadow-md transition-shadow ${color}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        <span className="text-3xl font-bold text-gray-900">{value}</span>
      </div>
      <p className="text-sm font-medium text-gray-600">{label}</p>
    </div>
  )
  return to ? <Link to={to}>{inner}</Link> : inner
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentApps, setRecentApps] = useState<Application[]>([])
  const [pendingSurvey, setPendingSurvey] = useState<Application[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      dashboardApi.stats(),
      dashboardApi.applications({ limit: 5 }),
      dashboardApi.applications({ status: 'recommended', limit: 10 }),
    ]).then(([s, recent, survey]) => {
      setStats(s)
      setRecentApps(recent.data)
      setPendingSurvey(survey.data)
    }).catch(console.error)
      .finally(() => setIsLoading(false))
  }, [])

  if (isLoading) return <div className="p-8 text-center text-gray-400">Memuat dashboard...</div>
  if (!stats) return null

  const approvalRate = stats.total > 0
    ? Math.round((stats.approved / stats.total) * 100)
    : 0

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <PageHeader
        title="Dashboard Admin"
        subtitle="Ringkasan pengajuan bantuan pendidikan tahun ajaran 2024/2025"
      />

      {/* Stat cards baris 1 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Pengajuan" value={stats.total} color="border-gray-100" icon="📋" to="/admin/applications" />
        <StatCard label="Perlu Verifikasi" value={stats.submitted} color="border-blue-100" icon="📥" to="/admin/applications" />
        <StatCard label="Sedang Dinilai" value={stats.under_review} color="border-yellow-100" icon="🔍" to="/admin/applications" />
        <StatCard label="Perlu Survei" value={stats.recommended} color="border-purple-100" icon="🏠" to="/admin/applications" />
      </div>

      {/* Stat cards baris 2 */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <StatCard label="Disetujui" value={stats.approved} color="border-green-100" icon="✅" />
        <StatCard label="Ditolak" value={stats.rejected} color="border-red-100" icon="❌" />
        <div className="bg-white rounded-xl border border-indigo-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-2xl">📊</span>
            <span className="text-3xl font-bold text-gray-900">{approvalRate}%</span>
          </div>
          <p className="text-sm font-medium text-gray-600">Tingkat Penerimaan</p>
        </div>
      </div>

      {/* Distribusi prioritas skor */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 mb-6">
        <h3 className="font-semibold text-gray-800 mb-4">Distribusi Prioritas Skor</h3>
        <div className="grid grid-cols-3 gap-6">
          {[
            { label: 'Prioritas Tinggi', value: stats.high_priority, color: 'bg-red-500', pct: stats.total > 0 ? (stats.high_priority / stats.total) * 100 : 0 },
            { label: 'Perlu Review', value: stats.medium_priority, color: 'bg-yellow-400', pct: stats.total > 0 ? (stats.medium_priority / stats.total) * 100 : 0 },
            { label: 'Prioritas Rendah', value: stats.low_priority, color: 'bg-green-500', pct: stats.total > 0 ? (stats.low_priority / stats.total) * 100 : 0 },
          ].map(({ label, value, color, pct }) => (
            <div key={label}>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">{label}</span>
                <span className="font-bold text-gray-900">{value}</span>
              </div>
              <div className="bg-gray-100 rounded-full h-2.5">
                <div className={`${color} h-2.5 rounded-full transition-all`} style={{ width: `${pct}%` }} />
              </div>
              <p className="text-xs text-gray-400 mt-1">{pct.toFixed(0)}% dari total</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Menunggu survei */}
        {pendingSurvey.length > 0 && (
          <section className="bg-white rounded-xl border border-purple-100 shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800">🏠 Menunggu Survei</h3>
              <Link to="/admin/applications" className="text-xs text-blue-600 hover:underline">Lihat semua</Link>
            </div>
            <div className="space-y-3">
              {pendingSurvey.slice(0, 5).map((app) => (
                <div key={app.id} className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{app.student?.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {app.assessment && <CategoryBadge category={app.assessment.auto_category} />}
                      <span className="text-xs text-gray-400">Skor: {app.assessment?.auto_score.toFixed(0)}</span>
                    </div>
                  </div>
                  <Link
                    to={`/admin/applications/${app.id}/survey`}
                    className="text-xs bg-purple-600 text-white px-3 py-1.5 rounded-lg hover:bg-purple-700 font-medium"
                  >
                    Input Survei
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Pengajuan terbaru */}
        <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">📋 Pengajuan Terbaru</h3>
            <Link to="/admin/applications" className="text-xs text-blue-600 hover:underline">Lihat semua</Link>
          </div>
          <div className="space-y-3">
            {recentApps.map((app) => (
              <Link
                key={app.id}
                to={`/admin/applications/${app.id}`}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors block"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{app.student?.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <StatusBadge status={app.status} />
                    {app.profile && (
                      <span className="text-xs text-gray-400">{formatCurrency(app.profile.penghasilan_ayah + app.profile.penghasilan_ibu)}/bln</span>
                    )}
                  </div>
                </div>
                <div className="text-right ml-3 flex-shrink-0">
                  {app.assessment && (
                    <div className="w-16">
                      <p className="text-xs font-bold text-gray-700 text-right mb-1">{app.assessment.auto_score.toFixed(0)}</p>
                      <ScoreBar score={app.assessment.auto_score} showLabel={false} />
                    </div>
                  )}
                  <p className="text-xs text-gray-400 mt-1">{app.submitted_at ? formatDate(app.submitted_at) : '-'}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
