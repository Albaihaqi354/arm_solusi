interface ScoreBarProps {
  score: number
  showLabel?: boolean
}

export default function ScoreBar({ score, showLabel = true }: ScoreBarProps) {
  const getColor = () => {
    if (score >= 70) return 'bg-red-500'
    if (score >= 40) return 'bg-yellow-400'
    return 'bg-green-500'
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-100 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all ${getColor()}`}
          style={{ width: `${Math.min(score, 100)}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-sm font-semibold text-gray-700 w-10 text-right">
          {score.toFixed(0)}
        </span>
      )}
    </div>
  )
}
