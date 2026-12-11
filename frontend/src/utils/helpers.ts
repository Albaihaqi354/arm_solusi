import type { ApplicationStatus, ScoreCategory } from '../types'

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(dateStr))
}

export function getStatusLabel(status: ApplicationStatus): string {
  const labels: Record<ApplicationStatus, string> = {
    draft: 'Draft',
    submitted: 'Diajukan',
    under_review: 'Sedang Ditinjau',
    recommended: 'Direkomendasikan Survei',
    surveyed: 'Sudah Disurvei',
    approved: 'Disetujui',
    rejected: 'Ditolak',
  }
  return labels[status] ?? status
}

export function getStatusColor(status: ApplicationStatus): string {
  const colors: Record<ApplicationStatus, string> = {
    draft: 'bg-gray-100 text-gray-700',
    submitted: 'bg-blue-100 text-blue-700',
    under_review: 'bg-yellow-100 text-yellow-700',
    recommended: 'bg-purple-100 text-purple-700',
    surveyed: 'bg-orange-100 text-orange-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
  }
  return colors[status] ?? 'bg-gray-100 text-gray-700'
}

export function getCategoryLabel(category: ScoreCategory): string {
  const labels: Record<ScoreCategory, string> = {
    high: 'Prioritas Tinggi',
    medium: 'Perlu Review',
    low: 'Prioritas Rendah',
  }
  return labels[category] ?? category
}

export function getCategoryColor(category: ScoreCategory): string {
  const colors: Record<ScoreCategory, string> = {
    high: 'bg-red-100 text-red-700',
    medium: 'bg-yellow-100 text-yellow-700',
    low: 'bg-green-100 text-green-700',
  }
  return colors[category] ?? 'bg-gray-100 text-gray-700'
}

export function getDocumentTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    sktm: 'Surat Keterangan Tidak Mampu (SKTM)',
    kartu_keluarga: 'Kartu Keluarga',
    rapor: 'Rapor',
    foto_rumah: 'Foto Rumah',
    lainnya: 'Dokumen Lainnya',
  }
  return labels[type] ?? type
}
