import type { ConditioningLog, ConditioningModality, ConditioningTarget } from '@/types/training'

export const oscarConditioningTargets: ConditioningTarget[] = [
  { weekStart: 1, weekEnd: 4, modality: 'bike', sessionsPerWeek: 2, durationMinutes: 30, heartRateMin: 115, heartRateMax: 130 },
  { weekStart: 5, weekEnd: 8, modality: 'bike', sessionsPerWeek: 2, durationMinutes: 40, heartRateMin: 115, heartRateMax: 130 },
  { weekStart: 9, weekEnd: 16, modality: 'bike', sessionsPerWeek: 2, durationMinutes: 45, heartRateMin: 115, heartRateMax: 130 },
  { weekStart: 1, weekEnd: 4, modality: 'ruck', sessionsPerWeek: 1, durationMinutes: 10, ruckWeight: 0 },
  { weekStart: 5, weekEnd: 8, modality: 'ruck', sessionsPerWeek: 1, durationMinutes: 20, ruckWeight: 10 },
  { weekStart: 9, weekEnd: 12, modality: 'ruck', sessionsPerWeek: 1, durationMinutes: 25, ruckWeight: 15 },
  { weekStart: 13, weekEnd: 16, modality: 'ruck', sessionsPerWeek: 1, durationMinutes: 30, ruckWeight: 20 },
]

export function getConditioningTarget(weekNumber: number, modality: ConditioningModality) {
  return oscarConditioningTargets.find((target) => target.modality === modality && weekNumber >= target.weekStart && weekNumber <= target.weekEnd)
}

export function calculateConditioningCompliance(logs: ConditioningLog[], weekNumber: number, modality: ConditioningModality) {
  const target = getConditioningTarget(weekNumber, modality)
  if (!target) return 0
  const completed = logs.filter((log) => log.weekNumber === weekNumber && log.modality === modality && log.durationMinutes >= target.durationMinutes).length
  return Math.min(100, Math.round((completed / target.sessionsPerWeek) * 100))
}

export function calculateAverageZone2HeartRate(logs: ConditioningLog[]) {
  const heartRates = logs.flatMap((log) => (log.averageHeartRate === undefined ? [] : [log.averageHeartRate]))
  return heartRates.length ? Math.round(heartRates.reduce((total, value) => total + value, 0) / heartRates.length) : undefined
}
