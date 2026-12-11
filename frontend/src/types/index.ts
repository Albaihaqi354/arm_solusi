// ============ User & Auth ============
export type Role = 'siswa' | 'operator' | 'asesor' | 'admin'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  created_at: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface LoginRequest {
  email: string
  password: string
}

// ============ Application ============
export type ApplicationStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'recommended'
  | 'surveyed'
  | 'approved'
  | 'rejected'

export type KondisiRumah = 'milik_sendiri' | 'kontrak' | 'menumpang'
export type KondisiBangunan = 'permanen' | 'semi_permanen' | 'tidak_permanen'
export type SumberAir = 'pdam' | 'sumur' | 'lainnya'

export interface StudentProfile {
  id: string
  application_id: string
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

export type DocumentType = 'sktm' | 'kartu_keluarga' | 'rapor' | 'foto_rumah' | 'lainnya'

export interface Document {
  id: string
  application_id: string
  type: DocumentType
  file_name: string
  file_path: string
  file_size: number
  mime_type: string
  uploaded_at: string
}

export type ScoreCategory = 'high' | 'medium' | 'low'
export type AssessorDecision = 'recommend_survey' | 'reject'
export type FinalDecision = 'approved' | 'rejected'

export interface ScoreBreakdown {
  penghasilan: number
  tanggungan: number
  aset: number
  kondisi_bangunan: number
  fasilitas_air: number
  sktm: number
  total_score: number
}

export interface Assessment {
  id: string
  application_id: string
  assessor_id?: string
  assessor?: User
  auto_score: number
  auto_category: ScoreCategory
  score_details: ScoreBreakdown
  assessor_note?: string
  assessor_decision?: AssessorDecision
  assessed_at?: string
  created_at: string
}

export interface SurveyResult {
  id: string
  application_id: string
  admin_id: string
  admin?: User
  catatan_survei: string
  final_decision: FinalDecision
  survey_date: string
  created_at: string
}

export interface Application {
  id: string
  student_id: string
  student?: User
  status: ApplicationStatus
  period: string
  submitted_at?: string
  created_at: string
  updated_at: string
  profile?: StudentProfile
  documents?: Document[]
  assessment?: Assessment
  survey_result?: SurveyResult
}

// ============ API Requests ============
export interface CreateApplicationRequest {
  period: string
  profile: Omit<StudentProfile, 'id' | 'application_id'>
}

export interface AssessRequest {
  assessor_note: string
  assessor_decision: AssessorDecision
}

export interface SurveyRequest {
  catatan_survei: string
  final_decision: FinalDecision
  survey_date: string
}

// ============ Dashboard ============
export interface DashboardStats {
  total: number
  draft: number
  submitted: number
  under_review: number
  recommended: number
  approved: number
  rejected: number
  high_priority: number
  medium_priority: number
  low_priority: number
}

// ============ API Response ============
export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}
