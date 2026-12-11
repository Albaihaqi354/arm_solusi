import type { ApplicationStatus, ScoreCategory } from '../../types'
import { getStatusLabel, getStatusColor, getCategoryLabel, getCategoryColor } from '../../utils/helpers'
import Badge from './Badge'

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return <Badge label={getStatusLabel(status)} className={getStatusColor(status)} />
}

export function CategoryBadge({ category }: { category: ScoreCategory }) {
  return <Badge label={getCategoryLabel(category)} className={getCategoryColor(category)} />
}
