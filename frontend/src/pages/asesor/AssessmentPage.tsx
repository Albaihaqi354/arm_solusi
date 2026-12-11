import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { applicationApi } from '../../services/api'
import type { Application, AssessorDecision } from '../../types'
import { StatusBadge, CategoryBadge } from '../../components/common/StatusBadge'
import ScoreBar from '../../components/common/ScoreBar'
import { formatCurrency, formatDate } from '../../utils/helpers'
import PageHeader from '../../components/common/PageHeader'

export default function AssessmentPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [app, setApp] = useState<Application | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [note, setNote] = useState('')
  const [noteError, setNoteError] = useState('')
  const [decision, setDecision] = useState<AssessorDecision>('recommend_survey')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    applicationApi.getById(id)
      .then((data) => {
        setApp(data)
        if (data.status !== 'under_review') {
          navigate('/asesor/applications')
        }
      })
      .catch(() => navigate('/asesor/applications'))
      .finally(() => setIsLoading(false))
  }, [id, navigate])

  const handleSubmit = async () => {
    if (!app) return
    // Validasi
    if (note.trim().length < 10) {
      setNoteError('Catatan penilaian wajib diisi minimal 10 karakter')
      return
    }
    setNoteError('')
    setIsSubmitting(true)
    setError('')
    try {
      await applicationApi.assess(app.id, {
        assessor_note: note,
        assessor_decision: decision,
      })
      navigate('/asesor/applications')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan penilaian')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) return <div className="p-8 text-center text-gray-400">Memuat data...</div>
  if (!app) return null

  const profile = app.profile
  const assessment = app.assessment
  const totalPenghasilan = profile ? profile.penghasilan_ayah + profile.penghasilan_ibu : 0

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/asesor/applications')} className="text-gray-400 hover:text-gray-600">
          ← Kembali
        </button>
        <div className="flex-1">
          <PageHeader
            title={`Penilaian: ${app.student?.name}`}
            subtitle={`Periode ${app.period} · Disubmit ${app.submitted_at ? formatDate(app.submitted_at) : '-'}`}
          />
        </div>
        <StatusBadge status={app.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Data Siswa */}
        <div className="lg:col-span-2 space-y-5">
          <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 mb-4">Ringkasan Data Pengajuan</h3>
            {profile && (
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div><dt className="text-gray-400 text-xs">NIS / Kelas</dt><dd className="font-medium">{profile.nis} / {profile.kelas}</dd></div>
                <div><dt className="text-gray-400 text-xs">Jumlah Tanggungan</dt><dd className="font-medium">{profile.jumlah_tanggungan} orang</dd></div>
                <div><dt className="text-gray-400 text-xs">Pekerjaan Ayah</dt><dd className="font-medium">{profile.pekerjaan_ayah || '-'}</dd></div>
                <div><dt className="text-gray-400 text-xs">Penghasilan Ayah</dt><dd className="font-medium">{formatCurrency(profile.penghasilan_ayah)}</dd></div>
                <div><dt className="text-gray-400 text-xs">Pekerjaan Ibu</dt><dd className="font-medium">{profile.pekerjaan_ibu || '-'}</dd></div>
                <div><dt className="text-gray-400 text-xs">Penghasilan Ibu</dt><dd className="font-medium">{formatCurrency(profile.penghasilan_ibu)}</dd></div>
                <div><dt className="text-gray-400 text-xs">Total Penghasilan</dt><dd className="font-bold text-blue-700">{formatCurrency(totalPenghasilan)}/bln</dd></div>
                <div><dt className="text-gray-400 text-xs">Status Rumah</dt><dd className="font-medium capitalize">{profile.kondisi_rumah.replace(/_/g, ' ')}</dd></div>
                <div><dt className="text-gray-400 text-xs">Kondisi Bangunan</dt><dd className="font-medium capitalize">{profile.kondisi_bangunan.replace(/_/g, ' ')}</dd></div>
                <div><dt className="text-gray-400 text-xs">SKTM</dt><dd className={`font-medium ${profile.memiliki_sktm ? 'text-green-700' : 'text-gray-500'}`}>{profile.memiliki_sktm ? '✓ Ada' : '✗ Tidak ada'}</dd></div>
                <div><dt className="text-gray-400 text-xs">Kepemilikan Motor</dt><dd className={`font-medium ${profile.kepemilikan_motor ? 'text-orange-600' : 'text-gray-500'}`}>{profile.kepemilikan_motor ? 'Punya' : 'Tidak'}</dd></div>
                <div><dt className="text-gray-400 text-xs">Kepemilikan Mobil</dt><dd className={`font-medium ${profile.kepemilikan_mobil ? 'text-orange-600' : 'text-gray-500'}`}>{profile.kepemilikan_mobil ? 'Punya' : 'Tidak'}</dd></div>
              </div>
            )}
            {profile?.keterangan_tambahan && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-400 mb-1">Keterangan Tambahan</p>
                <p className="text-sm text-gray-700">{profile.keterangan_tambahan}</p>
              </div>
            )}
          </section>

          {/* Dokumen */}
          <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 mb-3">Dokumen ({app.documents?.length ?? 0})</h3>
            {app.documents && app.documents.length > 0 ? (
              <div className="space-y-2">
                {app.documents.map((doc) => (
                  <div key={doc.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg text-sm">
                    <span>📄</span>
                    <span className="text-gray-700 flex-1">{doc.file_name}</span>
                    <span className="text-xs text-gray-400 capitalize">{doc.type}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">Tidak ada dokumen</p>
            )}
          </section>

          {/* Form Penilaian */}
          <section className="bg-white rounded-xl border border-blue-200 shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 mb-4">📋 Formulir Penilaian</h3>
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>
            )}
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1">Catatan Penilaian <span className="text-red-500">*</span></label>
              <textarea
                rows={4}
                value={note}
                onChange={(e) => { setNote(e.target.value); if (e.target.value.trim().length >= 10) setNoteError('') }}
                placeholder="Tuliskan hasil tinjauan Anda terhadap pengajuan ini..."
                className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 ${noteError ? 'border-red-400 focus:ring-red-400 bg-red-50' : 'border-gray-300 focus:ring-blue-500'}`}
              />
              {noteError && <p className="text-red-500 text-xs mt-1">⚠ {noteError}</p>}
            </div>
            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-3">Keputusan Asesor</label>
              <div className="grid grid-cols-2 gap-3">
                <label className={`flex items-start gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${decision === 'recommend_survey' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="decision" value="recommend_survey" checked={decision === 'recommend_survey'} onChange={() => setDecision('recommend_survey')} className="mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm text-blue-700">🔍 Rekomendasikan Survei</p>
                    <p className="text-xs text-gray-500 mt-1">Siswa layak untuk dilanjutkan ke tahap survei rumah</p>
                  </div>
                </label>
                <label className={`flex items-start gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${decision === 'reject' ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="decision" value="reject" checked={decision === 'reject'} onChange={() => setDecision('reject')} className="mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm text-red-600">✗ Tolak Pengajuan</p>
                    <p className="text-xs text-gray-500 mt-1">Pengajuan tidak memenuhi kriteria bantuan</p>
                  </div>
                </label>
              </div>
            </div>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-lg transition-colors"
            >
              {isSubmitting ? 'Menyimpan...' : 'Simpan Penilaian'}
            </button>
          </section>
        </div>

        {/* Kolom kanan — Skor */}
        <div className="space-y-5">
          {assessment && (
            <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sticky top-6">
              <h3 className="font-semibold text-gray-800 mb-4">Skor Otomatis</h3>
              <div className="text-center mb-4">
                <span className="text-5xl font-bold text-gray-900">{assessment.auto_score.toFixed(0)}</span>
                <span className="text-gray-400">/100</span>
                <div className="mt-2 flex justify-center">
                  <CategoryBadge category={assessment.auto_category} />
                </div>
              </div>
              <ScoreBar score={assessment.auto_score} showLabel={false} />

              {/* Rincian skor */}
              {assessment.score_details && (
                <div className="mt-5 space-y-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase">Rincian Komponen</p>
                  {[
                    { key: 'penghasilan', label: 'Penghasilan (35%)', max: 35 },
                    { key: 'tanggungan', label: 'Tanggungan (20%)', max: 20 },
                    { key: 'aset', label: 'Aset (15%)', max: 15 },
                    { key: 'kondisi_bangunan', label: 'Bangunan (15%)', max: 15 },
                    { key: 'fasilitas_air', label: 'Air (10%)', max: 10 },
                    { key: 'sktm', label: 'SKTM (5%)', max: 5 },
                  ].map(({ key, label, max }) => {
                    const val = (typeof assessment.score_details === 'string'
                      ? JSON.parse(assessment.score_details) as Record<string, number>
                      : assessment.score_details as unknown as Record<string, number>)[key] ?? 0
                    return (
                      <div key={key}>
                        <div className="flex justify-between text-xs mb-0.5">
                          <span className="text-gray-500">{label}</span>
                          <span className="font-medium text-gray-700">{val.toFixed(1)}/{max}</span>
                        </div>
                        <div className="bg-gray-100 rounded-full h-1.5">
                          <div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${(val / max) * 100}%` }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Panduan keputusan */}
              <div className="mt-5 p-3 bg-gray-50 rounded-lg text-xs space-y-1.5">
                <p className="font-semibold text-gray-600">Panduan Skor:</p>
                <p><span className="text-red-600 font-medium">70–100</span> → Prioritas Tinggi</p>
                <p><span className="text-yellow-600 font-medium">40–69</span> → Perlu Review</p>
                <p><span className="text-green-600 font-medium">0–39</span> → Prioritas Rendah</p>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
