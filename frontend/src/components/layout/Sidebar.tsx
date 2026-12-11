import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import type { Role } from '../../types'

interface NavItem {
  label: string
  to: string
  icon: string
}

const navByRole: Record<Role, NavItem[]> = {
  siswa: [
    { label: 'Dashboard', to: '/siswa/dashboard', icon: '🏠' },
    { label: 'Buat Pengajuan', to: '/siswa/apply', icon: '📝' },
  ],
  operator: [
    { label: 'Daftar Pengajuan', to: '/operator/applications', icon: '📋' },
  ],
  asesor: [
    { label: 'Daftar Pengajuan', to: '/asesor/applications', icon: '📋' },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin/dashboard', icon: '📊' },
    { label: 'Semua Pengajuan', to: '/admin/applications', icon: '📋' },
  ],
}

const roleLabel: Record<Role, string> = {
  siswa: 'Siswa',
  operator: 'Operator',
  asesor: 'Asesor',
  admin: 'Admin',
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  const navItems = navByRole[user.role] ?? []

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="w-60 min-h-screen bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🏫</span>
          <div>
            <p className="text-sm font-bold text-gray-900 leading-tight">Bantuan</p>
            <p className="text-sm font-bold text-blue-600 leading-tight">Pendidikan</p>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-b border-gray-100">
        <div className="bg-blue-50 rounded-lg px-3 py-2">
          <p className="text-xs text-gray-500">Masuk sebagai</p>
          <p className="text-sm font-semibold text-gray-800 truncate">{user.name}</p>
          <span className="inline-block text-xs bg-blue-100 text-blue-700 font-medium px-2 py-0.5 rounded-full mt-1">
            {roleLabel[user.role]}
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-5">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
        >
          <span>🚪</span>
          Keluar
        </button>
      </div>
    </aside>
  )
}
