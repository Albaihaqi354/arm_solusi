import { useState } from 'react'
import ApplicationTable from '../../components/common/ApplicationTable'
import PageHeader from '../../components/common/PageHeader'
import { useApplicationList } from '../../hooks/useApplicationList'

export default function AsesorApplicationList() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const { applications, total, isLoading } = useApplicationList({ status, search })

  return (
    <div className="p-6">
      <PageHeader
        title="Daftar Pengajuan"
        subtitle={`${total} pengajuan — perlu penilaian Anda`}
      />

      <div className="flex gap-3 mb-5">
        <input
          type="text"
          placeholder="Cari nama siswa..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Semua Status</option>
          <option value="under_review">Perlu Dinilai</option>
          <option value="recommended">Direkomendasikan</option>
          <option value="rejected">Ditolak</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <ApplicationTable
          applications={applications}
          isLoading={isLoading}
          detailPath={(app) => `/asesor/applications/${app.id}`}
          actionColumn={(app) =>
            app.status === 'under_review' ? (
              <a
                href={`/asesor/applications/${app.id}/assess`}
                className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-100 font-medium"
                onClick={(e) => { e.stopPropagation() }}
              >
                📋 Nilai
              </a>
            ) : null
          }
        />
      </div>
    </div>
  )
}
