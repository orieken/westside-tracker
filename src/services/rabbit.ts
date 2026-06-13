import { calculateWorkoutVolume } from '@/services/workoutLog'
import { exercises } from '@/data/exercises'
import type { MuscleGroup, RabbitMeasurementLog, RabbitSplitCategory, RabbitVolumeSummary, WorkoutDay, WorkoutLog } from '@/types/training'

const categoryByWorkoutId: Record<string, RabbitSplitCategory> = {
  'rabbit-glute-strength': 'glute_strength',
  'rabbit-upper-shape': 'upper_body',
  'rabbit-quad-glute': 'quad_glute',
  'rabbit-glute-pump': 'glute_hamstrings',
  'rabbit-optional-conditioning': 'optional_conditioning',
}

export const rabbitRequiredCategories: RabbitSplitCategory[] = ['glute_strength', 'upper_body', 'quad_glute', 'glute_hamstrings']
export const rabbitVolumeTargets: Record<keyof RabbitVolumeSummary, { min: number; max: number }> = {
  glutes: { min: 30, max: 40 },
  quads: { min: 18, max: 20 },
  hamstrings: { min: 14, max: 16 },
  shoulders: { min: 10, max: 14 },
  back: { min: 10, max: 14 },
  arms: { min: 6, max: 10 },
  core: { min: 6, max: 10 },
}

export function getRabbitSplitCategory(workoutId: string): RabbitSplitCategory | undefined {
  return categoryByWorkoutId[workoutId]
}

export function getRabbitSplitBlocks(workouts: WorkoutDay[]) {
  return workouts.map((workout) => ({ workout, category: getRabbitSplitCategory(workout.id) }))
}

export function calculateRabbitAdherence(logs: WorkoutLog[]) {
  const completed = new Set(
    logs
      .filter((log) => log.completed)
      .map((log) => getRabbitSplitCategory(log.workoutDayId))
      .filter((category): category is RabbitSplitCategory => Boolean(category)),
  )
  const completedRequired = rabbitRequiredCategories.filter((category) => completed.has(category)).length
  return {
    completedRequired,
    totalRequired: rabbitRequiredCategories.length,
    percent: Math.round((completedRequired / rabbitRequiredCategories.length) * 100),
    completedCategories: completed,
  }
}

export function calculateRabbitLowerBodyVolume(logs: WorkoutLog[]) {
  return logs
    .filter((log) => {
      const category = getRabbitSplitCategory(log.workoutDayId)
      return category === 'glute_strength' || category === 'quad_glute' || category === 'glute_hamstrings'
    })
    .reduce((total, log) => total + calculateWorkoutVolume(log), 0)
}

const muscleMetric: Partial<Record<MuscleGroup, keyof RabbitVolumeSummary>> = {
  glutes: 'glutes',
  quads: 'quads',
  hamstrings: 'hamstrings',
  shoulders: 'shoulders',
  back: 'back',
  lats: 'back',
  biceps: 'arms',
  triceps: 'arms',
  core: 'core',
}

const trackedGluteExercises = new Set(['hip-thrust', 'bulgarian-split-squat', 'cable-kickback', 'hip-abduction', 'glute-bridge', 'frog-pump'])

export function calculateRabbitWeeklySets(logs: WorkoutLog[]): RabbitVolumeSummary {
  const summary: RabbitVolumeSummary = { glutes: 0, quads: 0, hamstrings: 0, shoulders: 0, back: 0, arms: 0, core: 0 }
  for (const exerciseLog of logs.flatMap((log) => log.exercises)) {
    const exercise = exercises.find((item) => item.id === exerciseLog.exerciseId)
    const completedSets = exerciseLog.sets.filter((set) => set.completed).length
    const metrics = new Set(exercise?.muscleGroups.map((group) => muscleMetric[group]).filter((metric): metric is keyof RabbitVolumeSummary => Boolean(metric)))
    metrics.forEach((metric) => {
      if (metric !== 'glutes' || trackedGluteExercises.has(exerciseLog.exerciseId)) summary[metric] += completedSets
    })
  }
  return summary
}

export function getRabbitLiftTrend(logs: WorkoutLog[], exerciseId: string) {
  const points = logs
    .flatMap((log) => log.exercises.filter((exercise) => exercise.exerciseId === exerciseId).flatMap((exercise) => exercise.sets.map((set) => ({ date: log.date, weight: set.completed ? set.weight : undefined }))))
    .filter((point): point is { date: string; weight: number } => point.weight !== undefined)
    .sort((a, b) => a.date.localeCompare(b.date))
  const latest = points[points.length - 1]?.weight
  const best = points.length ? Math.max(...points.map((point) => point.weight)) : undefined
  const change = points.length > 1 ? points[points.length - 1].weight - points[0].weight : 0
  return { latest, best, change }
}

export function getRabbitMeasurementTrend(logs: RabbitMeasurementLog[], field: 'hipGluteInches' | 'waistInches') {
  const values = [...logs].sort((a, b) => a.date.localeCompare(b.date)).flatMap((log) => log[field] === undefined ? [] : [{ date: log.date, value: log[field]! }])
  return {
    latest: values[values.length - 1]?.value,
    change: values.length > 1 ? Math.round((values[values.length - 1].value - values[0].value) * 10) / 10 : 0,
  }
}
