import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { applicationApi, documentApi } from '../../services/api'
import type {
  KondisiRumah, KondisiBangunan, SumberAir,
  DocumentType, Application
} from '../../types'
import { formatCurrency } from '../../utils/helpers'
import PageHeader from '../../components/common/PageHeader'

// ─── Types ────────────────────────────────────────────────────────────────────
interface FormData {
  period: string
  nis: string
  kelas: string
  alamat: string
  nama_ayah: string
  pekerjaan_ayah: string
  penghasilan_ayah: number
  nama_ibu: string
  pekerjaan_ibu: string
  penghasilan_ibu: number
  jumlah_tanggungan: number
  kondisi_rumah: KondisiRumah
  kondisi_bangunan: KondisiBangunan
  sumber_air: SumberAir
  kepemilikan_motor: boolean
  kepemilikan_mobil: boolean
  memiliki_sktm: boolean
  keterangan_tambahan: string
}

const defaultForm: FormData = {
  period: '2024/2025',
  nis: '', kelas: '', alamat: '',
  nama_ayah: '', pekerjaan_ayah: '', penghasilan_ayah: 0,
  nama_ibu: '', pekerjaan_ibu: '', penghasilan_ibu: 0,
  jumlah_tanggungan: 1,
  kondisi_rumah: 'milik_sendiri',
  kondisi_bangunan: 'permanen',
  sumber_air: 'pdam',
  kepemilikan_motor: false, kepemilikan_mobil: false, memiliki_sktm: false,
  keterangan_tambahan: '',
}

const steps = ['Identitas Siswa', 'Data Orang Tua', 'Kondisi Ekonomi', 'Dokumen', 'Konfirmasi']

// ─── Step Indicators ──────────────────────────────────────────────────────────
function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-1 mb-8">
      {steps.map((label, i) => (
        <div key={i} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
              i < current ? 'bg-blue-600 text-white' :
              i === current ? 'bg-blue-600 text-white ring-4 ring-blue-100' :
              'bg-gray-200 text-gray-500'
            }`}>
              {i < current ? '✓' : i + 1}
            </div>
            <span className={`text-xs mt-1 whitespace-nowrap hidden sm:block ${i === current ? 'text-blue-600 font-medium' : 'text-gray-400'}`}>
              {label}
            </span>
          </div>
          {i < total - 1 && (
            <div className={`flex-1 h-0.5 mx-1 ${i < current ? 'bg-blue-600' : 'bg-gray-200'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Input helper ─────────────────────────────────────────────────────────────
function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  )
}

const inputCls = "w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ApplicationFormPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormData>(defaultForm)
  const [appId, setAppId] = useState<string | null>(id ?? null)
  const [existingApp, setExistingApp] = useState<Application | null>(null)
  const [files, setFiles] = useState<{ type: DocumentType; file: File }[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const validateStep = (s: number): boolean => {
    const errs: Record<string, string> = {}
    if (s === 0) {
      if (!form.nis.trim()) errs.nis = 'NIS wajib diisi'
      if (!form.kelas.trim()) errs.kelas = 'Kelas wajib diisi'
      if (!form.alamat.trim()) errs.alamat = 'Alamat wajib diisi'
    }
    if (s === 1) {
      if (!form.nama_ayah.trim()) errs.nama_ayah = 'Nama ayah wajib diisi'
      if (form.jumlah_tanggungan < 1) errs.jumlah_tanggungan = 'Minimal 1 orang tanggungan'
    }
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  // Load existing application if editing
  useEffect(() => {
    if (id) {
      applicationApi.getById(id).then((app) => {
        setExistingApp(app)
        if (app.profile) {
          setForm({
            period: app.period,
            nis: app.profile.nis,
            kelas: app.profile.kelas,
            alamat: app.profile.alamat,
            nama_ayah: app.profile.nama_ayah,
            pekerjaan_ayah: app.profile.pekerjaan_ayah,
            penghasilan_ayah: app.profile.penghasilan_ayah,
            nama_ibu: app.profile.nama_ibu,
            pekerjaan_ibu: app.profile.pekerjaan_ibu,
            penghasilan_ibu: app.profile.penghasilan_ibu,
            jumlah_tanggungan: app.profile.jumlah_tanggungan,
            kondisi_rumah: app.profile.kondisi_rumah,
            kondisi_bangunan: app.profile.kondisi_bangunan,
            sumber_air: app.profile.sumber_air,
            kepemilikan_motor: app.profile.kepemilikan_motor,
            kepemilikan_mobil: app.profile.kepemilikan_mobil,
            memiliki_sktm: app.profile.memiliki_sktm,
            keterangan_tambahan: app.profile.keterangan_tambahan,
          })
        }
      }).catch(() => navigate('/siswa/dashboard'))
    }
  }, [id, navigate])

  const set = (key: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const val = e.target.type === 'checkbox'
      ? (e.target as HTMLInputElement).checked
      : e.target.type === 'number' ? Number(e.target.value) : e.target.value
    setForm((prev) => ({ ...prev, [key]: val }))
  }

  const handleSaveDraft = async () => {
    setIsSaving(true)
    setError('')
    try {
      const payload = {
        period: form.period,
        profile: {
          nis: form.nis, kelas: form.kelas, alamat: form.alamat,
          nama_ayah: form.nama_ayah, pekerjaan_ayah: form.pekerjaan_ayah, penghasilan_ayah: form.penghasilan_ayah,
          nama_ibu: form.nama_ibu, pekerjaan_ibu: form.pekerjaan_ibu, penghasilan_ibu: form.penghasilan_ibu,
          jumlah_tanggungan: form.jumlah_tanggungan, kondisi_rumah: form.kondisi_rumah,
          kondisi_bangunan: form.kondisi_bangunan, sumber_air: form.sumber_air,
          kepemilikan_motor: form.kepemilikan_motor, kepemilikan_mobil: form.kepemilikan_mobil,
          memiliki_sktm: form.memiliki_sktm, keterangan_tambahan: form.keterangan_tambahan,
        },
      }
      if (appId) {
        await applicationApi.update(appId, payload)
      } else {
        const created = await applicationApi.create(payload)
        setAppId(created.id)
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan')
    } finally {
      setIsSaving(false)
    }
  }

  const handleNext = async () => {
    if (!validateStep(step)) return
    if (step === 2) {
      await handleSaveDraft()
    }
    setStep((s) => s + 1)
  }

  const handleUploadFiles = async () => {
    if (!appId || files.length === 0) return
    for (const f of files) {
      await documentApi.upload(appId, f.file, f.type)
    }
  }

  const handleSubmit = async () => {
    if (!appId) {
      setError('Simpan data terlebih dahulu')
      return
    }
    setIsSubmitting(true)
    setError('')
    try {
      // Upload dokumen jika ada
      await handleUploadFiles()
      // Submit pengajuan
      await applicationApi.submit(appId)
      navigate('/siswa/dashboard')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal mengajukan')
    } finally {
      setIsSubmitting(false)
    }
  }

  const addFile = (type: DocumentType, file: File) => {
    setFiles((prev) => {
      const filtered = prev.filter((f) => f.type !== type)
      return [...filtered, { type, file }]
    })
  }

  const removeFile = (type: DocumentType) => {
    setFiles((prev) => prev.filter((f) => f.type !== type))
  }

  const totalPenghasilan = form.penghasilan_ayah + form.penghasilan_ibu

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <PageHeader
        title={id ? 'Lanjutkan Pengajuan' : 'Buat Pengajuan Baru'}
        subtitle="Isi data dengan benar dan lengkap"
      />

      <StepIndicator current={step} total={steps.length} />

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">{error}</div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">

        {/* Step 0 — Identitas Siswa */}
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-800 mb-4">Identitas Siswa</h2>
            <Field label="Periode Pengajuan" required>
              <select value={form.period} onChange={set('period')} className={inputCls}>
                <option value="2024/2025">2024/2025</option>
                <option value="2025/2026">2025/2026</option>
              </select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="NIS" required>
                <input type="text" value={form.nis} onChange={set('nis')} placeholder="cth: 2024001"
                  className={`${inputCls} ${fieldErrors.nis ? 'border-red-400 bg-red-50 focus:ring-red-400' : ''}`} />
                {fieldErrors.nis && <p className="text-red-500 text-xs mt-1">⚠ {fieldErrors.nis}</p>}
              </Field>
              <Field label="Kelas" required>
                <input type="text" value={form.kelas} onChange={set('kelas')} placeholder="cth: X-IPA-1"
                  className={`${inputCls} ${fieldErrors.kelas ? 'border-red-400 bg-red-50 focus:ring-red-400' : ''}`} />
                {fieldErrors.kelas && <p className="text-red-500 text-xs mt-1">⚠ {fieldErrors.kelas}</p>}
              </Field>
            </div>
            <Field label="Alamat Lengkap" required>
              <textarea value={form.alamat} onChange={set('alamat')} rows={3} placeholder="Jl. ..."
                className={`${inputCls} ${fieldErrors.alamat ? 'border-red-400 bg-red-50 focus:ring-red-400' : ''}`} />
              {fieldErrors.alamat && <p className="text-red-500 text-xs mt-1">⚠ {fieldErrors.alamat}</p>}
            </Field>
          </div>
        )}

        {/* Step 1 — Data Orang Tua */}
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-semibold text-gray-800">Data Ayah / Wali</h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Nama Ayah">
                <input type="text" value={form.nama_ayah} onChange={set('nama_ayah')} className={inputCls} />
              </Field>
              <Field label="Pekerjaan">
                <input type="text" value={form.pekerjaan_ayah} onChange={set('pekerjaan_ayah')} className={inputCls} />
              </Field>
            </div>
            <Field label="Penghasilan per Bulan (Rp)">
              <input type="number" min={0} value={form.penghasilan_ayah} onChange={set('penghasilan_ayah')} className={inputCls} />
              <p className="text-xs text-gray-400 mt-1">{formatCurrency(form.penghasilan_ayah)}</p>
            </Field>

            <div className="border-t border-gray-100 pt-5">
              <h2 className="font-semibold text-gray-800 mb-4">Data Ibu / Wali</h2>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Nama Ibu">
                  <input type="text" value={form.nama_ibu} onChange={set('nama_ibu')} className={inputCls} />
                </Field>
                <Field label="Pekerjaan">
                  <input type="text" value={form.pekerjaan_ibu} onChange={set('pekerjaan_ibu')} className={inputCls} />
                </Field>
              </div>
              <div className="mt-4">
                <Field label="Penghasilan per Bulan (Rp)">
                  <input type="number" min={0} value={form.penghasilan_ibu} onChange={set('penghasilan_ibu')} className={inputCls} />
                  <p className="text-xs text-gray-400 mt-1">{formatCurrency(form.penghasilan_ibu)}</p>
                </Field>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-3 text-sm">
              <span className="text-gray-500">Total Penghasilan Keluarga: </span>
              <span className="font-bold text-blue-700">{formatCurrency(totalPenghasilan)}/bulan</span>
            </div>

            <Field label="Jumlah Tanggungan Keluarga" required>
              <input type="number" min={1} max={20} value={form.jumlah_tanggungan} onChange={set('jumlah_tanggungan')}
                className={`${inputCls} ${fieldErrors.jumlah_tanggungan ? 'border-red-400 bg-red-50' : ''}`} />
              {fieldErrors.jumlah_tanggungan && <p className="text-red-500 text-xs mt-1">⚠ {fieldErrors.jumlah_tanggungan}</p>}
            </Field>
          </div>
        )}

        {/* Step 2 — Kondisi Ekonomi */}
        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-800 mb-2">Kondisi Tempat Tinggal & Aset</h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Status Kepemilikan Rumah" required>
                <select value={form.kondisi_rumah} onChange={set('kondisi_rumah')} className={inputCls}>
                  <option value="milik_sendiri">Milik Sendiri</option>
                  <option value="kontrak">Kontrak / Sewa</option>
                  <option value="menumpang">Menumpang</option>
                </select>
              </Field>
              <Field label="Kondisi Bangunan" required>
                <select value={form.kondisi_bangunan} onChange={set('kondisi_bangunan')} className={inputCls}>
                  <option value="permanen">Permanen</option>
                  <option value="semi_permanen">Semi Permanen</option>
                  <option value="tidak_permanen">Tidak Permanen</option>
                </select>
              </Field>
            </div>
            <Field label="Sumber Air Bersih" required>
              <select value={form.sumber_air} onChange={set('sumber_air')} className={inputCls}>
                <option value="pdam">PDAM</option>
                <option value="sumur">Sumur</option>
                <option value="lainnya">Lainnya</option>
              </select>
            </Field>

            <div className="space-y-3 pt-2">
              <p className="text-sm font-medium text-gray-700">Kepemilikan Aset</p>
              {[
                { key: 'kepemilikan_motor' as const, label: '🏍️ Memiliki Kendaraan Bermotor (Motor)' },
                { key: 'kepemilikan_mobil' as const, label: '🚗 Memiliki Mobil' },
                { key: 'memiliki_sktm' as const, label: '📄 Memiliki Surat Keterangan Tidak Mampu (SKTM)' },
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                  <input
                    type="checkbox"
                    checked={form[key] as boolean}
                    onChange={set(key)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className="text-sm text-gray-700">{label}</span>
                </label>
              ))}
            </div>

            <Field label="Keterangan Tambahan (opsional)">
              <textarea
                value={form.keterangan_tambahan}
                onChange={set('keterangan_tambahan')}
                rows={3}
                placeholder="Informasi tambahan yang perlu diketahui..."
                className={inputCls}
              />
            </Field>
          </div>
        )}

        {/* Step 3 — Upload Dokumen */}
        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-800 mb-2">Upload Dokumen Pendukung</h2>
            <p className="text-sm text-gray-500">Upload dokumen yang relevan. Semua format file diterima (PDF, JPG, PNG).</p>

            {[
              { type: 'sktm' as DocumentType, label: 'Surat Keterangan Tidak Mampu (SKTM)', required: form.memiliki_sktm },
              { type: 'kartu_keluarga' as DocumentType, label: 'Kartu Keluarga (KK)', required: true },
              { type: 'rapor' as DocumentType, label: 'Rapor Terakhir', required: false },
              { type: 'foto_rumah' as DocumentType, label: 'Foto Kondisi Rumah', required: false },
            ].map(({ type, label, required: req }) => {
              const uploadedFile = files.find((f) => f.type === type)
              const existing = existingApp?.documents?.find((d) => d.type === type)
              return (
                <div key={type} className={`border rounded-lg p-4 ${req ? 'border-blue-200 bg-blue-50' : 'border-gray-200'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{label}</p>
                      {req && <span className="text-xs text-blue-600">Wajib</span>}
                    </div>
                    {(uploadedFile || existing) && (
                      <button onClick={() => removeFile(type)} className="text-xs text-red-500 hover:underline">Hapus</button>
                    )}
                  </div>
                  {uploadedFile ? (
                    <p className="text-xs text-green-700 bg-green-50 rounded px-2 py-1">✓ {uploadedFile.file.name}</p>
                  ) : existing ? (
                    <p className="text-xs text-gray-500 bg-gray-50 rounded px-2 py-1">📄 {existing.file_name} (sudah ada)</p>
                  ) : (
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) addFile(type, file)
                      }}
                      className="text-xs text-gray-500 file:mr-3 file:py-1 file:px-3 file:rounded file:border file:border-gray-300 file:bg-white file:text-xs file:text-gray-700 hover:file:bg-gray-50"
                    />
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Step 4 — Konfirmasi */}
        {step === 4 && (
          <div className="space-y-5">
            <h2 className="font-semibold text-gray-800">Konfirmasi & Submit</h2>
            <div className="bg-gray-50 rounded-lg p-4 text-sm space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div><span className="text-gray-500">Periode</span><p className="font-medium">{form.period}</p></div>
                <div><span className="text-gray-500">NIS / Kelas</span><p className="font-medium">{form.nis} / {form.kelas}</p></div>
                <div><span className="text-gray-500">Total Penghasilan</span><p className="font-semibold text-blue-700">{formatCurrency(totalPenghasilan)}/bln</p></div>
                <div><span className="text-gray-500">Jumlah Tanggungan</span><p className="font-medium">{form.jumlah_tanggungan} orang</p></div>
                <div><span className="text-gray-500">Status Rumah</span><p className="font-medium capitalize">{form.kondisi_rumah.replace('_', ' ')}</p></div>
                <div><span className="text-gray-500">Kondisi Bangunan</span><p className="font-medium capitalize">{form.kondisi_bangunan.replace(/_/g, ' ')}</p></div>
                <div><span className="text-gray-500">SKTM</span><p className={`font-medium ${form.memiliki_sktm ? 'text-green-700' : 'text-gray-600'}`}>{form.memiliki_sktm ? 'Ada' : 'Tidak ada'}</p></div>
                <div><span className="text-gray-500">Dokumen diupload</span><p className="font-medium">{files.length} file</p></div>
              </div>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
              <p className="font-medium mb-1">⚠️ Perhatian</p>
              <p>Setelah disubmit, data tidak dapat diubah. Pastikan semua informasi sudah benar dan dokumen sudah diupload.</p>
            </div>
          </div>
        )}
      </div>

      {/* Navigation buttons */}
      <div className="flex justify-between mt-5">
        <button
          onClick={() => step > 0 ? setStep((s) => s - 1) : navigate('/siswa/dashboard')}
          className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          {step === 0 ? 'Batal' : '← Kembali'}
        </button>

        <div className="flex gap-3">
          {step < 4 ? (
            <button
              onClick={handleNext}
              disabled={isSaving}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors"
            >
              {isSaving ? 'Menyimpan...' : 'Lanjut →'}
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 disabled:opacity-60 transition-colors"
            >
              {isSubmitting ? 'Mengajukan...' : '✓ Submit Pengajuan'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
