import type { BilateralMetric, RehabLog } from '@/types/training'

export function calculateRightSideRatio(metric: BilateralMetric) {
  return metric.left > 0 ? Math.round((metric.right / metric.left) * 100) : 0
}

export function rightSideTrend(logs: RehabLog[], select: (log: RehabLog) => BilateralMetric) {
  if (logs.length < 2) return 0
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date))
  return select(sorted[sorted.length - 1]).right - select(sorted[0]).right
}

export function hasRehabPlateau(logs: RehabLog[], select: (log: RehabLog) => BilateralMetric) {
  return logs.length >= 3 && rightSideTrend(logs.slice(-3), select) <= 0
}

export function getPainWarning(logs: RehabLog[]) {
  if (logs.length < 2) return undefined
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date))
  const previous = sorted[sorted.length - 2]
  const latest = sorted[sorted.length - 1]
  if (latest.backPain > previous.backPain || latest.hipPain > previous.hipPain) {
    return 'Pain is trending upward. Consider reducing load and consult a qualified professional if it persists or worsens.'
  }
}
