import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { applicationApi } from '../../services/api'
import type { Application, FinalDecision } from '../../types'
import { StatusBadge, CategoryBadge } from '../../components/common/StatusBadge'
import ScoreBar from '../../components/common/ScoreBar'
import { formatCurrency, formatDate } from '../../utils/helpers'
import PageHeader from '../../components/common/PageHeader'

export default function SurveyPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [app, setApp] = useState<Application | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [catatan, setCatatan] = useState('')
  const [catatanError, setCatatanError] = useState('')
  const [decision, setDecision] = useState<FinalDecision>('approved')
  const [surveyDate, setSurveyDate] = useState(new Date().toISOString().split('T')[0])
  const [surveyDateError, setSurveyDateError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    applicationApi.getById(id)
      .then((data) => {
        setApp(data)
        if (data.status !== 'recommended') {
          navigate('/admin/applications')
        }
      })
      .catch(() => navigate('/admin/applications'))
      .finally(() => setIsLoading(false))
  }, [id, navigate])

  const handleSubmit = async () => {
    if (!app) return
    // Validasi
    let valid = true
    if (!surveyDate) { setSurveyDateError('Tanggal survei wajib diisi'); valid = false }
    else setSurveyDateError('')
    if (catatan.trim().length < 10) { setCatatanError('Catatan survei wajib diisi minimal 10 karakter'); valid = false }
    else setCatatanError('')
    if (!valid) return

    setIsSubmitting(true)
    setError('')
    try {
      await applicationApi.survey(app.id, {
        catatan_survei: catatan,
        final_decision: decision,
        survey_date: surveyDate,
      })
      navigate('/admin/applications')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan hasil survei')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) return <div className="p-8 text-center text-gray-400">Memuat data...</div>
  if (!app) return null

  const profile = app.profile
  const assessment = app.assessment

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/admin/applications')} className="text-gray-400 hover:text-gray-600">← Kembali</button>
        <div className="flex-1">
          <PageHeader
            title={`Input Survei: ${app.student?.name}`}
            subtitle={`Periode ${app.period}`}
          />
        </div>
        <StatusBadge status={app.status} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Ringkasan */}
        <div className="lg:col-span-2 space-y-5">
          <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 mb-4">Data Pengajuan</h3>
            {profile && (
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div><dt className="text-gray-400 text-xs">Nama Siswa</dt><dd className="font-medium">{app.student?.name}</dd></div>
                <div><dt className="text-gray-400 text-xs">Kelas</dt><dd className="font-medium">{profile.kelas}</dd></div>
                <div><dt className="text-gray-400 text-xs">Alamat</dt><dd className="font-medium text-xs">{profile.alamat}</dd></div>
                <div><dt className="text-gray-400 text-xs">Total Penghasilan</dt><dd className="font-bold text-blue-700">{formatCurrency(profile.penghasilan_ayah + profile.penghasilan_ibu)}/bln</dd></div>
                <div><dt className="text-gray-400 text-xs">Tanggungan</dt><dd className="font-medium">{profile.jumlah_tanggungan} orang</dd></div>
                <div><dt className="text-gray-400 text-xs">Kondisi Rumah</dt><dd className="font-medium capitalize">{profile.kondisi_rumah.replace(/_/g, ' ')}</dd></div>
              </div>
            )}
          </section>

          {/* Catatan asesor */}
          {assessment?.assessor_note && (
            <section className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <p className="text-xs font-semibold text-yellow-700 mb-1">Catatan Asesor</p>
              <p className="text-sm text-gray-700">{assessment.assessor_note}</p>
              {assessment.assessed_at && (
                <p className="text-xs text-gray-400 mt-2">{formatDate(assessment.assessed_at)}</p>
              )}
            </section>
          )}

          {/* Form Survei */}
          <section className="bg-white rounded-xl border border-purple-200 shadow-sm p-5">
            <h3 className="font-semibold text-gray-800 mb-4">🏠 Hasil Survei Lapangan</h3>
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Survei <span className="text-red-500">*</span></label>
              <input
                type="date"
                value={surveyDate}
                onChange={(e) => { setSurveyDate(e.target.value); if (e.target.value) setSurveyDateError('') }}
                max={new Date().toISOString().split('T')[0]}
                className={`border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 w-full ${surveyDateError ? 'border-red-400 focus:ring-red-400 bg-red-50' : 'border-gray-300 focus:ring-blue-500'}`}
              />
              {surveyDateError && <p className="text-red-500 text-xs mt-1">⚠ {surveyDateError}</p>}
            </div>

            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1">Catatan Hasil Survei <span className="text-red-500">*</span></label>
              <textarea
                rows={4}
                value={catatan}
                onChange={(e) => { setCatatan(e.target.value); if (e.target.value.trim().length >= 10) setCatatanError('') }}
                placeholder="Deskripsikan kondisi sebenarnya berdasarkan hasil kunjungan lapangan..."
                className={`w-full border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 ${catatanError ? 'border-red-400 focus:ring-red-400 bg-red-50' : 'border-gray-300 focus:ring-purple-500'}`}
              />
              {catatanError && <p className="text-red-500 text-xs mt-1">⚠ {catatanError}</p>}
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">Keputusan Akhir</label>
              <div className="grid grid-cols-2 gap-3">
                <label className={`flex items-start gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${decision === 'approved' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="final" value="approved" checked={decision === 'approved'} onChange={() => setDecision('approved')} className="mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm text-green-700">✅ Layak Mendapat Bantuan</p>
                    <p className="text-xs text-gray-500 mt-1">Kondisi lapangan sesuai dan siswa layak menerima bantuan</p>
                  </div>
                </label>
                <label className={`flex items-start gap-3 p-4 border-2 rounded-xl cursor-pointer transition-colors ${decision === 'rejected' ? 'border-red-400 bg-red-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" name="final" value="rejected" checked={decision === 'rejected'} onChange={() => setDecision('rejected')} className="mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm text-red-600">❌ Tidak Layak</p>
                    <p className="text-xs text-gray-500 mt-1">Kondisi lapangan tidak sesuai atau tidak memenuhi syarat</p>
                  </div>
                </label>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`w-full font-semibold py-3 rounded-lg transition-colors disabled:opacity-60 text-white ${
                decision === 'approved' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-500 hover:bg-red-600'
              }`}
            >
              {isSubmitting ? 'Menyimpan...' : `Simpan Keputusan: ${decision === 'approved' ? 'Layak' : 'Tidak Layak'}`}
            </button>
          </section>
        </div>

        {/* Kolom kanan */}
        <div className="space-y-4">
          {assessment && (
            <section className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sticky top-6">
              <h3 className="font-semibold text-gray-800 mb-3">Skor Kelayakan</h3>
              <div className="text-center mb-3">
                <span className="text-4xl font-bold text-gray-900">{assessment.auto_score.toFixed(0)}</span>
                <span className="text-gray-400 text-sm">/100</span>
                <div className="mt-2 flex justify-center">
                  <CategoryBadge category={assessment.auto_category} />
                </div>
              </div>
              <ScoreBar score={assessment.auto_score} showLabel={false} />
              <div className="mt-4 text-xs text-gray-500 text-center">
                Direkomendasikan survei oleh {assessment.assessor?.name ?? 'asesor'}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
