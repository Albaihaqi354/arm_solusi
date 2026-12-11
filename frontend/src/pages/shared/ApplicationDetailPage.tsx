import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { applicationApi } from '../../services/api'
import type { Application } from '../../types'
import { StatusBadge, CategoryBadge } from '../../components/common/StatusBadge'
import ScoreBar from '../../components/common/ScoreBar'
import { formatCurrency, formatDate, getDocumentTypeLabel } from '../../utils/helpers'
import { useAuth } from '../../context/AuthContext'

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [app, setApp] = useState<Application | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setIsLoading(true)
    applicationApi.getById(id)
      .then((data) => {
        setApp(data)
        setError(null)
      })
      .catch((err) => {
        console.error('Failed to load application:', err)
        setError('Gagal memuat data pengajuan. Pastikan Anda memiliki akses.')
      })
      .finally(() => setIsLoading(false))
  }, [id])

  if (isLoading) return (
    <div className="p-8 text-center text-gray-400">Memuat data...</div>
  )

  if (error) return (
    <div className="p-8 max-w-lg mx-auto">
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
        <p className="text-4xl mb-3">⚠️</p>
        <p className="font-semibold text-red-700 mb-2">Terjadi Kesalahan</p>
        <p className="text-sm text-red-600 mb-4">{error}</p>
        <button
          onClick={() => navigate(-1)}
          className="text-sm bg-white border border-red-300 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50"
        >
          ← Kembali
        </button>
      </div>
    </div>
  )

  if (!app) return null

  const profile = app.profile
  const assessment = app.assessment
  const survey = app.survey_result

  const getBackPath = () => {
    switch (user?.role) {
      case 'operator': return '/operator/applications'
      case 'asesor': return '/asesor/applications'
      case 'admin': return '/admin/applications'
      default: return '/siswa/dashboard'
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(getBackPath())} className="text-gray-400 hover:text-gray-600">
          ← Kembali
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">
            Detail Pengajuan — {app.student?.name}
          </h1>
          <p className="text-sm text-gray-500">Periode {app.period}</p>
        </div>
        <StatusBadge status={app.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Kolom kiri — data siswa */}
        <div className="lg:col-span-2 space-y-5">

          {/* Data Siswa */}
          <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-800 mb-4">Data Siswa</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div><dt className="text-gray-500">Nama</dt><dd className="font-medium text-gray-900">{app.student?.name}</dd></div>
              <div><dt className="text-gray-500">Email</dt><dd className="font-medium text-gray-900">{app.student?.email}</dd></div>
              <div><dt className="text-gray-500">NIS</dt><dd className="font-medium text-gray-900">{profile?.nis || '-'}</dd></div>
              <div><dt className="text-gray-500">Kelas</dt><dd className="font-medium text-gray-900">{profile?.kelas || '-'}</dd></div>
              <div className="col-span-2"><dt className="text-gray-500">Alamat</dt><dd className="font-medium text-gray-900">{profile?.alamat || '-'}</dd></div>
            </dl>
          </section>

          {/* Data Orang Tua */}
          {profile && (
            <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <h2 className="font-semibold text-gray-800 mb-4">Data Orang Tua / Wali</h2>
              <div className="grid grid-cols-2 gap-5 text-sm">
                <div>
                  <p className="font-medium text-gray-700 mb-2">Ayah</p>
                  <dl className="space-y-2">
                    <div><dt className="text-gray-500">Nama</dt><dd>{profile.nama_ayah || '-'}</dd></div>
                    <div><dt className="text-gray-500">Pekerjaan</dt><dd>{profile.pekerjaan_ayah || '-'}</dd></div>
                    <div><dt className="text-gray-500">Penghasilan</dt><dd className="font-semibold text-gray-900">{formatCurrency(profile.penghasilan_ayah)}</dd></div>
                  </dl>
                </div>
                <div>
                  <p className="font-medium text-gray-700 mb-2">Ibu</p>
                  <dl className="space-y-2">
                    <div><dt className="text-gray-500">Nama</dt><dd>{profile.nama_ibu || '-'}</dd></div>
                    <div><dt className="text-gray-500">Pekerjaan</dt><dd>{profile.pekerjaan_ibu || '-'}</dd></div>
                    <div><dt className="text-gray-500">Penghasilan</dt><dd className="font-semibold text-gray-900">{formatCurrency(profile.penghasilan_ibu)}</dd></div>
                  </dl>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-4 text-sm">
                <div><dt className="text-gray-500">Total Penghasilan</dt><dd className="font-bold text-gray-900">{formatCurrency(profile.penghasilan_ayah + profile.penghasilan_ibu)}</dd></div>
                <div><dt className="text-gray-500">Jumlah Tanggungan</dt><dd className="font-semibold">{profile.jumlah_tanggungan} orang</dd></div>
                <div><dt className="text-gray-500">Memiliki SKTM</dt><dd className={profile.memiliki_sktm ? 'text-green-600 font-semibold' : 'text-red-500 font-semibold'}>{profile.memiliki_sktm ? 'Ya' : 'Tidak'}</dd></div>
              </div>
            </section>
          )}

          {/* Kondisi Ekonomi */}
          {profile && (
            <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <h2 className="font-semibold text-gray-800 mb-4">Kondisi Ekonomi</h2>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div><dt className="text-gray-500">Kepemilikan Rumah</dt><dd className="font-medium capitalize">{profile.kondisi_rumah?.replace('_', ' ')}</dd></div>
                <div><dt className="text-gray-500">Kondisi Bangunan</dt><dd className="font-medium capitalize">{profile.kondisi_bangunan?.replace(/_/g, ' ')}</dd></div>
                <div><dt className="text-gray-500">Sumber Air</dt><dd className="font-medium capitalize">{profile.sumber_air}</dd></div>
                <div><dt className="text-gray-500">Kepemilikan Motor</dt><dd className={profile.kepemilikan_motor ? 'text-orange-600 font-medium' : 'font-medium'}>{profile.kepemilikan_motor ? 'Punya' : 'Tidak'}</dd></div>
                <div><dt className="text-gray-500">Kepemilikan Mobil</dt><dd className={profile.kepemilikan_mobil ? 'text-orange-600 font-medium' : 'font-medium'}>{profile.kepemilikan_mobil ? 'Punya' : 'Tidak'}</dd></div>
              </dl>
              {profile.keterangan_tambahan && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-sm text-gray-500">Keterangan Tambahan</p>
                  <p className="text-sm text-gray-800 mt-1">{profile.keterangan_tambahan}</p>
                </div>
              )}
            </section>
          )}

          {/* Dokumen */}
          <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-800 mb-3">Dokumen Pendukung</h2>
            {app.documents && app.documents.length > 0 ? (
              <div className="space-y-2">
                {app.documents.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm">
                    <div className="flex items-center gap-2">
                      <span>📄</span>
                      <div>
                        <p className="font-medium text-gray-800">{getDocumentTypeLabel(doc.type)}</p>
                        <p className="text-xs text-gray-400">{doc.file_name}</p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-400">{formatDate(doc.uploaded_at)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">Belum ada dokumen yang diupload</p>
            )}
          </section>
        </div>

        {/* Kolom kanan — skor & history */}
        <div className="space-y-5">
          {/* Auto Score */}
          {assessment && (
            <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <h2 className="font-semibold text-gray-800 mb-4">Skor Otomatis</h2>
              <div className="text-center mb-4">
                <span className="text-4xl font-bold text-gray-900">{assessment.auto_score.toFixed(0)}</span>
                <span className="text-gray-400 text-sm">/100</span>
                <div className="mt-2">
                  <CategoryBadge category={assessment.auto_category} />
                </div>
              </div>
              <ScoreBar score={assessment.auto_score} showLabel={false} />
              {assessment.score_details && (
                <div className="mt-4 space-y-2 text-xs">
                  <p className="text-gray-500 font-medium">Rincian Skor</p>
                  {Object.entries(
                    typeof assessment.score_details === 'string'
                      ? JSON.parse(assessment.score_details)
                      : assessment.score_details
                  ).filter(([k]) => k !== 'total_score').map(([key, val]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-gray-500 capitalize">{key.replace(/_/g, ' ')}</span>
                      <span className="font-semibold text-gray-700">{(val as number).toFixed(1)}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Catatan Asesor */}
          {assessment?.assessor_note && (
            <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <h2 className="font-semibold text-gray-800 mb-2">Catatan Asesor</h2>
              <p className="text-sm text-gray-600">{assessment.assessor_note}</p>
              {assessment.assessor && (
                <p className="text-xs text-gray-400 mt-2">— {assessment.assessor.name}, {formatDate(assessment.assessed_at || '')}</p>
              )}
            </section>
          )}

          {/* Hasil Survei */}
          {survey && (
            <section className={`rounded-xl border shadow-sm p-5 ${survey.final_decision === 'approved' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <h2 className="font-semibold text-gray-800 mb-2">Hasil Survei</h2>
              <p className={`text-sm font-bold ${survey.final_decision === 'approved' ? 'text-green-700' : 'text-red-700'}`}>
                {survey.final_decision === 'approved' ? '✅ Disetujui' : '❌ Ditolak'}
              </p>
              <p className="text-sm text-gray-600 mt-2">{survey.catatan_survei}</p>
              <p className="text-xs text-gray-400 mt-2">Tanggal survei: {formatDate(survey.survey_date)}</p>
            </section>
          )}

          {/* Timeline */}
          <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h2 className="font-semibold text-gray-800 mb-3">Timeline</h2>
            <div className="space-y-3 text-xs">
              <div className="flex gap-2">
                <span className="text-blue-500 mt-0.5">●</span>
                <div><p className="font-medium text-gray-700">Pengajuan Dibuat</p><p className="text-gray-400">{formatDate(app.created_at)}</p></div>
              </div>
              {app.submitted_at && (
                <div className="flex gap-2">
                  <span className="text-purple-500 mt-0.5">●</span>
                  <div><p className="font-medium text-gray-700">Disubmit</p><p className="text-gray-400">{formatDate(app.submitted_at)}</p></div>
                </div>
              )}
              {assessment?.assessed_at && (
                <div className="flex gap-2">
                  <span className="text-yellow-500 mt-0.5">●</span>
                  <div><p className="font-medium text-gray-700">Dinilai Asesor</p><p className="text-gray-400">{formatDate(assessment.assessed_at)}</p></div>
                </div>
              )}
              {survey && (
                <div className="flex gap-2">
                  <span className={survey.final_decision === 'approved' ? 'text-green-500 mt-0.5' : 'text-red-500 mt-0.5'}>●</span>
                  <div><p className="font-medium text-gray-700">Keputusan Final</p><p className="text-gray-400">{formatDate(survey.survey_date)}</p></div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
