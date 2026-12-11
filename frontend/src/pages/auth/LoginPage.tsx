import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../services/api'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: typeof fieldErrors = {}
    if (!email.trim()) errs.email = 'Email wajib diisi'
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Format email tidak valid'
    if (!password) errs.password = 'Password wajib diisi'
    else if (password.length < 6) errs.password = 'Password minimal 6 karakter'
    if (Object.keys(errs).length > 0) { setFieldErrors(errs); return }
    setFieldErrors({})
    setError('')
    setIsLoading(true)
    try {
      const res = await authApi.login({ email, password })
      login(res.token, res.user)
      switch (res.user.role) {
        case 'siswa': navigate('/siswa/dashboard'); break
        case 'operator': navigate('/operator/applications'); break
        case 'asesor': navigate('/asesor/applications'); break
        case 'admin': navigate('/admin/dashboard'); break
      }
    } catch {
      setError('Email atau password salah')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="text-4xl mb-3">🏫</div>
          <h1 className="text-2xl font-bold text-gray-900">Bantuan Pendidikan</h1>
          <p className="text-gray-500 mt-1 text-sm">Sistem Pengajuan Bantuan Biaya Pendidikan</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => { setEmail(e.target.value); if (fieldErrors.email) setFieldErrors(p => ({...p, email: ''})) }}
              className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 ${fieldErrors.email ? 'border-red-400 bg-red-50 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-500 focus:border-transparent'}`}
              placeholder="masukkan email"
            />
            {fieldErrors.email && <p className="text-red-500 text-xs mt-1">⚠ {fieldErrors.email}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => { setPassword(e.target.value); if (fieldErrors.password) setFieldErrors(p => ({...p, password: ''})) }}
              className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 ${fieldErrors.password ? 'border-red-400 bg-red-50 focus:ring-red-400' : 'border-gray-300 focus:ring-blue-500 focus:border-transparent'}`}
              placeholder="masukkan password"
            />
            {fieldErrors.password && <p className="text-red-500 text-xs mt-1">⚠ {fieldErrors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg transition-colors"
          >
            {isLoading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-500 font-medium mb-2">Akun Demo:</p>
          <div className="space-y-1 text-xs text-gray-600">
            <p>🎓 <strong>Siswa:</strong> budi@student.id / password123</p>
            <p>🖥️ <strong>Operator:</strong> operator@sekolah.id / password123</p>
            <p>📋 <strong>Asesor:</strong> asesor@sekolah.id / password123</p>
            <p>⚙️ <strong>Admin:</strong> admin@sekolah.id / password123</p>
          </div>
        </div>
      </div>
    </div>
  )
}
