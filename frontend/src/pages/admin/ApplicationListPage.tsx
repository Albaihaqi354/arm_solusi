import { useState } from 'react'
import ApplicationTable from '../../components/common/ApplicationTable'
import PageHeader from '../../components/common/PageHeader'
import { useApplicationList } from '../../hooks/useApplicationList'

export default function AdminApplicationList() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const { applications, total, isLoading } = useApplicationList({ status, search })

  return (
    <div className="p-6">
      <PageHeader
        title="Semua Pengajuan"
        subtitle={`Total ${total} pengajuan`}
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
          <option value="draft">Draft</option>
          <option value="submitted">Diajukan</option>
          <option value="under_review">Sedang Ditinjau</option>
          <option value="recommended">Direkomendasikan</option>
          <option value="approved">Disetujui</option>
          <option value="rejected">Ditolak</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <ApplicationTable
          applications={applications}
          isLoading={isLoading}
          detailPath={(app) => `/admin/applications/${app.id}`}
          actionColumn={(app) =>
            app.status === 'recommended' ? (
              <a
                href={`/admin/applications/${app.id}/survey`}
                className="text-xs bg-purple-50 text-purple-700 border border-purple-200 px-3 py-1.5 rounded-lg hover:bg-purple-100 font-medium"
                onClick={(e) => { e.stopPropagation() }}
              >
                🔍 Input Survei
              </a>
            ) : null
          }
        />
      </div>
    </div>
  )
}
