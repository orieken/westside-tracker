import { exercises } from '@/data/exercises'
import type { Exercise, ProgramEnrollment, WorkoutDay, WorkoutLog, WorkoutSetLog } from '@/types/training'

function now() {
  return new Date().toISOString()
}

export function createWorkoutLog(athleteId: string, enrollment: ProgramEnrollment, resolvedWeek: number, workout: WorkoutDay, date = new Date().toISOString().slice(0, 10), exerciseLibrary: Exercise[] = exercises): WorkoutLog {
  const timestamp = now()
  return {
    id: `${athleteId}-${enrollment.id}-${resolvedWeek}-${workout.id}-${date}`,
    athleteId,
    programEnrollmentId: enrollment.id,
    resolvedWeek,
    workoutDayId: workout.id,
    date,
    titleSnapshot: workout.title,
    dayLabelSnapshot: workout.dayLabel,
    focusSnapshot: workout.focus,
    exercises: workout.exercises.map((exercise, exerciseIndex) => ({
      id: `${workout.id}-exercise-${exerciseIndex + 1}`,
      exerciseId: exercise.exerciseId,
      exerciseName: exerciseLibrary.find((item) => item.id === exercise.exerciseId)?.name ?? exercise.exerciseId,
      notes: exercise.notes,
      blockTitle: workout.blocks?.find((block) => block.exercises.some((item) => item.sets[0]?.id === exercise.sets[0]?.id))?.title,
      blockType: workout.blocks?.find((block) => block.exercises.some((item) => item.sets[0]?.id === exercise.sets[0]?.id))?.type,
      intensity: exercise.intensity,
      rest: exercise.rest,
      progression: exercise.progression,
      substitutions: exercise.substitutions,
      sets: exercise.sets.map((set, setIndex) => ({
        id: `${workout.id}-exercise-${exerciseIndex + 1}-set-${setIndex + 1}`,
        prescriptionSetId: set.id,
        plannedReps: set.reps,
        plannedPercentage: set.percentage,
        actualReps: set.reps,
        completed: false,
      })),
    })),
    pain: { back: 0, hip: 0, elbowShoulder: 0 },
    completed: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

export function calculateWorkoutVolume(log: WorkoutLog): number {
  return log.exercises.flatMap((exercise) => exercise.sets).reduce((total, set) => total + (set.completed ? (set.actualReps ?? 0) * (set.weight ?? 0) : 0), 0)
}

export function estimatedOneRepMax(set: WorkoutSetLog): number | null {
  if (!set.weight || !set.actualReps || set.actualReps < 1) return null
  return Math.round(set.weight * (1 + set.actualReps / 30))
}

export function topSet(log: WorkoutLog): WorkoutSetLog | null {
  return log.exercises
    .flatMap((exercise) => exercise.sets)
    .filter((set) => set.completed && set.weight)
    .sort((a, b) => (estimatedOneRepMax(b) ?? 0) - (estimatedOneRepMax(a) ?? 0))[0] ?? null
}

export function calculateLogCompletion(log: WorkoutLog): boolean {
  const sets = log.exercises.flatMap((exercise) => exercise.sets)
  return sets.length > 0 && sets.every((set) => set.completed)
}
