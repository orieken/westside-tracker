import { createSeedTrainingState } from '@/data/seed'
import { generateProgram } from '@/program/programGenerator'
import { generateRabbitProgram } from '@/program/rabbitProgramGenerator'
import { localStorageService } from '@/services/storage'
import type { LegacyTrainingState, MultiAthleteState } from '@/types/training'

export const TRAINING_STORAGE_KEY = 'westside-training-state'
export const TRAINING_SCHEMA_VERSION = 3

interface VersionTwoEnvelope {
  version: 2
  state: LegacyTrainingState
}

function isCurrentState(value: unknown): value is MultiAthleteState {
  const candidate = value as MultiAthleteState
  return candidate?.schemaVersion === TRAINING_SCHEMA_VERSION && Array.isArray(candidate.athletes) && Array.isArray(candidate.programEnrollments)
}

function isVersionTwoEnvelope(value: unknown): value is VersionTwoEnvelope {
  const candidate = value as VersionTwoEnvelope
  return candidate?.version === 2 && Boolean(candidate.state?.program?.weeks)
}

function normalizeCurrentState(state: MultiAthleteState): MultiAthleteState {
  const normalized = {
    ...state,
    workoutLogs: state.workoutLogs ?? [],
    conditioningLogs: state.conditioningLogs ?? [],
    rehabLogs: state.rehabLogs ?? [],
    pullupLogs: state.pullupLogs ?? [],
    nutritionLogs: state.nutritionLogs ?? [],
    weeklyCheckIns: state.weeklyCheckIns ?? [],
    threeWeekReviews: state.threeWeekReviews ?? [],
    rabbitCoachRecommendations: state.rabbitCoachRecommendations ?? [],
    rabbitMeasurementLogs: state.rabbitMeasurementLogs ?? [],
    customExercises: state.customExercises ?? [],
    weeklyCoachReports: state.weeklyCoachReports ?? [],
  }
  normalized.programEnrollments = normalized.programEnrollments.map((enrollment) => {
    const hasStructuredDetails = enrollment.program.weeks.every((week) => week.workouts.every((workout) => workout.blocks?.length))
    const isBodybuilding = enrollment.templateId === 'rabbit-glute-leg-bodybuilding' || enrollment.program.durationWeeks === 1
    const rabbitHasLatestDetails = !isBodybuilding || enrollment.program.weeks.some((week) => week.workouts.some((workout) => workout.id === 'rabbit-glute-strength' && workout.blocks?.some((block) => block.title === 'Barbell Hip Thrust')))
    if (hasStructuredDetails && rabbitHasLatestDetails) return enrollment
    const upgraded = isBodybuilding ? generateRabbitProgram(enrollment.startedAt) : generateProgram(enrollment.startedAt)
    for (const week of upgraded.weeks) {
      for (const workout of week.workouts) {
        const existing = enrollment.program.weeks.find((item) => item.weekNumber === week.weekNumber)?.workouts.find((item) => item.id === workout.id)
        if (existing) Object.assign(workout, { completed: existing.completed, actualDurationMinutes: existing.actualDurationMinutes, notes: existing.notes, pain: existing.pain })
      }
    }
    return { ...enrollment, program: upgraded }
  })
  return normalized
}

function migrateVersionTwo(legacy: LegacyTrainingState): MultiAthleteState {
  const state = createSeedTrainingState(legacy.program.startedAt)
  const oscarEnrollment = state.programEnrollments.find((item) => item.athleteId === 'oscar')

  if (oscarEnrollment) {
    oscarEnrollment.program = structuredClone(legacy.program)
    oscarEnrollment.program.name = 'V2 Westside Powerbuilding Block'
    oscarEnrollment.activeWeek = Math.min(Math.max(legacy.activeWeekNumber ?? 1, 1), 16)
    oscarEnrollment.program.weeks[15].maxEffortLower = 'Test Deadlift - build toward a 475 lb attempt'
  }

  state.strengthGoals = legacy.goals.map((goal) => ({
    ...goal,
    athleteId: 'oscar',
    target: goal.lift === 'deadlift' ? 475 : goal.target,
  }))

  state.workoutLogs = []
  state.cardioSessions = legacy.cardioSessions.map((entry) => ({ ...entry, athleteId: 'oscar' }))
  state.recoveryEntries = legacy.recoveryEntries.map((entry) => ({ ...entry, athleteId: 'oscar' }))
  state.nutritionEntries = legacy.nutritionEntries.map((entry) => ({ ...entry, athleteId: 'oscar' }))
  state.gluteActivationEntries = legacy.gluteActivationEntries.map((entry) => ({ ...entry, athleteId: 'oscar' }))
  state.weeklyReviews = legacy.weeklyReviews.map((entry) => ({ ...entry, athleteId: 'oscar' }))
  state.conditioningLogs = []
  state.rehabLogs = []
  state.pullupLogs = []
  state.nutritionLogs = []
  state.weeklyCheckIns = []
  state.threeWeekReviews = []
  state.rabbitCoachRecommendations = []
  state.rabbitMeasurementLogs = []
  state.customExercises = []
  state.weeklyCoachReports = []
  return state
}

export const trainingPersistenceService = {
  load(): MultiAthleteState {
    const stored = localStorageService.get<unknown>(TRAINING_STORAGE_KEY, null)
    if (isCurrentState(stored)) return normalizeCurrentState(stored)
    if (isVersionTwoEnvelope(stored)) return migrateVersionTwo(stored.state)
    return createSeedTrainingState()
  },
  save(state: MultiAthleteState) {
    localStorageService.set(TRAINING_STORAGE_KEY, state)
  },
  clear() {
    localStorageService.remove(TRAINING_STORAGE_KEY)
  },
}
