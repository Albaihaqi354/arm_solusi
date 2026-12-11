import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const roleLabel: Record<string, string> = {
  siswa: 'Siswa',
  operator: 'Operator',
  asesor: 'Asesor',
  admin: 'Admin',
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🏫</span>
          <span className="font-semibold text-gray-800">Bantuan Pendidikan</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium text-gray-800">{user?.name}</p>
            <p className="text-xs text-gray-400">{user ? roleLabel[user.role] : ''}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-sm text-red-500 hover:text-red-700 font-medium"
          >
            Keluar
          </button>
        </div>
      </div>
    </nav>
  )
}
