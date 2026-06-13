import type { PullupProgressLog } from '@/types/training'

export function getPullupProgress(logs: PullupProgressLog[], target = 10) {
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date))
  const latest = sorted[sorted.length - 1]?.strictReps ?? 0
  const start = sorted[0]?.strictReps ?? 0
  const best = Math.max(0, ...logs.map((log) => log.strictReps))
  return { latest, best, change: latest - start, target, percent: Math.min(100, Math.round((latest / target) * 100)) }
}
