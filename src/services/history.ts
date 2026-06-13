import { calculateRabbitWeeklySets } from '@/services/rabbit'
import { calculateReadiness } from '@/services/readiness'
import { calculateWorkoutVolume, estimatedOneRepMax } from '@/services/workoutLog'
import type { ConditioningLog, NutritionLog, RabbitMeasurementLog, WeeklyCheckIn, WorkoutLog } from '@/types/training'

export interface TrendPoint {
  label: string
  value: number
}

function byDate<T extends { date: string }>(items: T[]) {
  return [...items].sort((a, b) => a.date.localeCompare(b.date))
}

function shortDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function exerciseEstimatedMaxTrend(logs: WorkoutLog[], exerciseIds: string[]): TrendPoint[] {
  return byDate(logs).flatMap((log) => {
    const values = log.exercises
      .filter((exercise) => exerciseIds.includes(exercise.exerciseId))
      .flatMap((exercise) => exercise.sets)
      .flatMap((set) => set.completed ? [estimatedOneRepMax(set)] : [])
      .filter((value): value is number => value !== null)
    return values.length ? [{ label: shortDate(log.date), value: Math.max(...values) }] : []
  })
}

export function workoutVolumeTrend(logs: WorkoutLog[]): TrendPoint[] {
  return byDate(logs).flatMap((log) => {
    const volume = calculateWorkoutVolume(log)
    return volume ? [{ label: shortDate(log.date), value: volume }] : []
  })
}

export function conditioningMinutesTrend(logs: ConditioningLog[]): TrendPoint[] {
  return byDate(logs).map((log) => ({ label: shortDate(log.date), value: log.durationMinutes }))
}

export function readinessTrend(checkIns: WeeklyCheckIn[]): TrendPoint[] {
  return byDate(checkIns).map((checkIn) => ({ label: shortDate(checkIn.date), value: calculateReadiness(checkIn).score }))
}

export function bodyweightTrend(logs: NutritionLog[]): TrendPoint[] {
  return byDate(logs).flatMap((log) => log.bodyweight === undefined ? [] : [{ label: shortDate(log.date), value: log.bodyweight }])
}

export function measurementTrend(logs: RabbitMeasurementLog[], field: 'hipGluteInches' | 'waistInches'): TrendPoint[] {
  return byDate(logs).flatMap((log) => log[field] === undefined ? [] : [{ label: shortDate(log.date), value: log[field]! }])
}

export function rabbitGluteSetTrend(logs: WorkoutLog[]): TrendPoint[] {
  const weeks = new Map<string, WorkoutLog[]>()
  for (const log of byDate(logs)) {
    const date = new Date(`${log.date}T00:00:00`)
    const day = date.getDay() || 7
    date.setDate(date.getDate() - day + 1)
    const key = date.toISOString().slice(0, 10)
    weeks.set(key, [...(weeks.get(key) ?? []), log])
  }
  return [...weeks.entries()].map(([date, weekLogs]) => ({ label: shortDate(date), value: calculateRabbitWeeklySets(weekLogs).glutes }))
}

export function summarizeWorkoutHistory(logs: WorkoutLog[]) {
  const completed = logs.filter((log) => log.completed)
  return {
    total: logs.length,
    completed: completed.length,
    minutes: completed.reduce((sum, log) => sum + (log.durationMinutes ?? 0), 0),
    volume: completed.reduce((sum, log) => sum + calculateWorkoutVolume(log), 0),
  }
}
