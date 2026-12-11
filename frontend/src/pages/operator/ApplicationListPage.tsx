import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ApplicationTable from '../../components/common/ApplicationTable'
import PageHeader from '../../components/common/PageHeader'
import { useApplicationList } from '../../hooks/useApplicationList'
import { applicationApi } from '../../services/api'
import type { Application } from '../../types'
import { useToast } from '../../components/common/Toast'

export default function OperatorApplicationList() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const { applications, total, isLoading, refetch } = useApplicationList({ status, search })
  const { show, ToastContainer } = useToast()

  const handleVerify = async (app: Application, approved: boolean) => {
    try {
      await applicationApi.verify(app.id, approved, approved ? 'Dokumen lengkap' : 'Dokumen tidak lengkap')
      show(approved ? 'Pengajuan berhasil diverifikasi' : 'Pengajuan ditolak', approved ? 'success' : 'warning')
      refetch()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal memverifikasi'
      show(msg, 'error')
    }
  }

  return (
    <div className="p-6">
      <ToastContainer />
      <PageHeader
        title="Daftar Pengajuan"
        subtitle={`${total} pengajuan ditemukan`}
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
          <option value="submitted">Diajukan</option>
          <option value="under_review">Sedang Ditinjau</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <ApplicationTable
          applications={applications}
          isLoading={isLoading}
          detailPath={(app) => `/operator/applications/${app.id}`}
          actionColumn={(app) =>
            app.status === 'submitted' ? (
              <div className="flex gap-2 justify-end">
                <button
                  onClick={() => handleVerify(app, true)}
                  className="text-xs bg-green-50 text-green-700 border border-green-200 px-3 py-1.5 rounded-lg hover:bg-green-100 font-medium"
                >
                  ✓ Verifikasi
                </button>
                <button
                  onClick={() => handleVerify(app, false)}
                  className="text-xs bg-red-50 text-red-600 border border-red-200 px-3 py-1.5 rounded-lg hover:bg-red-100 font-medium"
                >
                  ✗ Tolak
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate(`/operator/applications/${app.id}`)}
                className="text-xs text-blue-600 hover:underline"
              >
                Detail
              </button>
            )
          }
        />
      </div>
    </div>
  )
}
