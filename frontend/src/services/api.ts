import axios from 'axios'
import type {
  AuthResponse,
  LoginRequest,
  Application,
  CreateApplicationRequest,
  AssessRequest,
  SurveyRequest,
  DashboardStats,
  PaginatedResponse,
} from '../types'

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Inject JWT token ke setiap request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 → redirect ke login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ============ Auth ============
export const authApi = {
  login: (data: LoginRequest) =>
    api.post<AuthResponse>('/auth/login', data).then((r) => r.data),

  me: () =>
    api.get<AuthResponse['user']>('/auth/me').then((r) => r.data),
}

// ============ Applications ============
export const applicationApi = {
  create: (data: CreateApplicationRequest) =>
    api.post<Application>('/applications', data).then((r) => r.data),

  list: (params?: { status?: string; page?: number; limit?: number }) =>
    api.get<PaginatedResponse<Application>>('/applications', { params }).then((r) => r.data),

  getById: (id: string) =>
    api.get<Application>(`/applications/${id}`).then((r) => r.data),

  update: (id: string, data: Partial<CreateApplicationRequest>) =>
    api.put<Application>(`/applications/${id}`, data).then((r) => r.data),

  submit: (id: string) =>
    api.post<Application>(`/applications/${id}/submit`).then((r) => r.data),

  verify: (id: string, approved: boolean, note?: string) =>
    api.post<Application>(`/applications/${id}/verify`, { approved, note }).then((r) => r.data),

  assess: (id: string, data: AssessRequest) =>
    api.post<Application>(`/applications/${id}/assess`, data).then((r) => r.data),

  survey: (id: string, data: SurveyRequest) =>
    api.post<Application>(`/applications/${id}/survey`, data).then((r) => r.data),
}

// ============ Documents ============
export const documentApi = {
  upload: (applicationId: string, file: File, type: string) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', type)
    return api.post(`/applications/${applicationId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data)
  },

  list: (applicationId: string) =>
    api.get(`/applications/${applicationId}/documents`).then((r) => r.data),

  delete: (applicationId: string, docId: string) =>
    api.delete(`/applications/${applicationId}/documents/${docId}`).then((r) => r.data),
}

// ============ Dashboard ============
export const dashboardApi = {
  stats: () =>
    api.get<DashboardStats>('/dashboard/stats').then((r) => r.data),

  applications: (params?: { status?: string; search?: string; page?: number; limit?: number }) =>
    api.get<PaginatedResponse<Application>>('/dashboard/applications', { params }).then((r) => r.data),
}

export default api
