import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './components/layout/ProtectedRoute'

// Auth
import LoginPage from './pages/auth/LoginPage'

// Siswa
import SiswaDashboard from './pages/siswa/DashboardPage'
import ApplicationFormPage from './pages/siswa/ApplicationFormPage'

// Operator
import OperatorApplicationList from './pages/operator/ApplicationListPage'

// Asesor
import AsesorApplicationList from './pages/asesor/ApplicationListPage'
import AssessmentPage from './pages/asesor/AssessmentPage'

// Admin
import AdminDashboard from './pages/admin/DashboardPage'
import AdminApplicationList from './pages/admin/ApplicationListPage'
import SurveyPage from './pages/admin/SurveyPage'

// Shared
import ApplicationDetailPage from './pages/shared/ApplicationDetailPage'

function AppRoutes() {
  const { user } = useAuth()

  const getDefaultRoute = () => {
    if (!user) return '/login'
    switch (user.role) {
      case 'siswa': return '/siswa/dashboard'
      case 'operator': return '/operator/applications'
      case 'asesor': return '/asesor/applications'
      case 'admin': return '/admin/dashboard'
      default: return '/login'
    }
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* Siswa */}
      <Route element={<ProtectedRoute allowedRoles={['siswa']} />}>
        <Route element={<AppLayout />}>
          <Route path="/siswa/dashboard" element={<SiswaDashboard />} />
          <Route path="/siswa/apply" element={<ApplicationFormPage />} />
          <Route path="/siswa/apply/:id" element={<ApplicationFormPage />} />
        </Route>
      </Route>

      {/* Operator */}
      <Route element={<ProtectedRoute allowedRoles={['operator']} />}>
        <Route element={<AppLayout />}>
          <Route path="/operator/applications" element={<OperatorApplicationList />} />
          <Route path="/operator/applications/:id" element={<ApplicationDetailPage />} />
        </Route>
      </Route>

      {/* Asesor */}
      <Route element={<ProtectedRoute allowedRoles={['asesor']} />}>
        <Route element={<AppLayout />}>
          <Route path="/asesor/applications" element={<AsesorApplicationList />} />
          <Route path="/asesor/applications/:id" element={<ApplicationDetailPage />} />
          <Route path="/asesor/applications/:id/assess" element={<AssessmentPage />} />
        </Route>
      </Route>

      {/* Admin */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route element={<AppLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/applications" element={<AdminApplicationList />} />
          <Route path="/admin/applications/:id" element={<ApplicationDetailPage />} />
          <Route path="/admin/applications/:id/survey" element={<SurveyPage />} />
        </Route>
      </Route>

      <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />
      <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
