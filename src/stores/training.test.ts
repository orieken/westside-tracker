import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { beforeEach, describe, expect, it } from 'vitest'

import { TRAINING_SCHEMA_VERSION } from '@/services/trainingPersistence'
import { useTrainingStore } from './training'

describe('multi-athlete training store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('starts with Oscar and Rabbit in separate enrollments', () => {
    const store = useTrainingStore()

    expect(store.state.athletes.map((athlete) => athlete.id)).toEqual(['oscar', 'rabbit'])
    expect(store.activeEnrollment.athleteId).toBe('oscar')
    expect(store.activeEnrollment.program.weeks).toHaveLength(16)
  })

  it('switches to Rabbit and resolves the recurring split', () => {
    const store = useTrainingStore()

    store.switchAthlete('rabbit')

    expect(store.activeAthlete.displayName).toBe('Bodybuilding Athlete')
    expect(store.activeEnrollment.program.durationWeeks).toBe(1)
    expect(store.workouts).toHaveLength(5)
    expect(store.strengthGoals).toHaveLength(0)
  })

  it('keeps workout completion scoped to one athlete', () => {
    const store = useTrainingStore()
    store.toggleWorkout(store.workouts[0].id)

    store.switchAthlete('rabbit')

    expect(store.workouts.every((workout) => !workout.completed)).toBe(true)
  })

  it('keeps training-max edits scoped to Oscar', () => {
    const store = useTrainingStore()

    store.setTrainingMax('bench', 325)
    store.switchAthlete('rabbit')

    expect(store.strengthGoals).toHaveLength(0)
    expect(store.state.strengthGoals.find((goal) => goal.athleteId === 'oscar' && goal.lift === 'bench')?.trainingMax).toBe(325)
  })

  it('edits the active athlete enrollment only', () => {
    const store = useTrainingStore()
    const oscarTitle = store.workouts[0].title
    store.switchAthlete('rabbit')

    store.editWorkoutTemplate(1, store.workouts[0].id, { title: 'Rabbit Custom Glute Day' })
    store.switchAthlete('oscar')

    expect(store.workouts[0].title).toBe(oscarTitle)
  })

  it('resets only the active athlete enrollment', () => {
    const store = useTrainingStore()
    store.switchAthlete('rabbit')
    store.editWorkoutTemplate(1, store.workouts[0].id, { title: 'Rabbit Custom Day' })

    store.resetActiveEnrollment()
    store.switchAthlete('oscar')

    expect(store.state.programEnrollments.find((item) => item.athleteId === 'rabbit')?.program.weeks[0].workouts[0].title).toBe('Glute Strength + Lengthened Position')
    expect(store.workouts[0].title).toBe('Max Effort Bench + Chest + Triceps + Zone 2')
  })

  it('persists active athlete using schema version three', async () => {
    const store = useTrainingStore()
    store.switchAthlete('rabbit')
    await nextTick()

    const persisted = JSON.parse(window.localStorage.getItem('westside-training-state') ?? '{}')
    expect(persisted.schemaVersion).toBe(TRAINING_SCHEMA_VERSION)
    expect(persisted.activeAthleteId).toBe('rabbit')
  })

  it('creates and updates athlete-scoped workout logs', () => {
    const store = useTrainingStore()
    const oscarWorkout = store.workouts[0]
    const oscarLog = store.openWorkoutLog(oscarWorkout.id)!
    const oscarSet = oscarLog.exercises[0].sets[0]
    store.updateWorkoutSet(oscarLog.id, oscarLog.exercises[0].id, oscarSet.id, { completed: true, weight: 300, actualReps: 3 })

    store.switchAthlete('rabbit')

    expect(store.athleteWorkoutLogs).toHaveLength(0)
    expect(store.state.workoutLogs[0].athleteId).toBe('oscar')
    expect(store.state.workoutLogs[0].exercises[0].sets[0].weight).toBe(300)
  })

  it('updates exercise notes inside the active athlete log', () => {
    const store = useTrainingStore()
    const log = store.openWorkoutLog(store.workouts[0].id)!

    store.updateWorkoutExerciseNotes(log.id, log.exercises[0].id, 'Keep shoulders packed')

    expect(store.athleteWorkoutLogs[0].exercises[0].notes).toBe('Keep shoulders packed')
  })

  it('refreshes an incomplete log from current program without replacing completed history', () => {
    const store = useTrainingStore()
    const workout = store.workouts[0]
    const log = store.openWorkoutLog(workout.id)!
    log.exercises = log.exercises.slice(0, 1)

    store.refreshWorkoutLogPrescription(workout.id)
    expect(store.getWorkoutLog(workout.id)?.exercises.length).toBe(workout.exercises.length)

    store.updateWorkoutLog(log.id, { completed: true })
    store.getWorkoutLog(workout.id)!.exercises = store.getWorkoutLog(workout.id)!.exercises.slice(0, 1)
    store.refreshWorkoutLogPrescription(workout.id)
    expect(store.getWorkoutLog(workout.id)?.exercises).toHaveLength(1)
  })

  it('keeps Rabbit optional bodyweight preference and recommendations scoped', () => {
    const store = useTrainingStore()
    store.switchAthlete('rabbit')
    store.setBodyweightTracking(true)
    store.addRabbitCoachRecommendation({
      id: 'rabbit-rec',
      athleteId: 'rabbit',
      generatedAt: '2026-06-10',
      readiness: 'green',
      summary: 'Continue',
      adherenceAdjustment: 'On track',
      recoveryAdjustment: 'Continue',
    })
    store.switchAthlete('oscar')

    expect(store.state.athletes.find((athlete) => athlete.id === 'rabbit')?.preferences.bodyweightTrackingEnabled).toBe(true)
    expect(store.activeAthlete.preferences.bodyweightTrackingEnabled).toBe(true)
    expect(store.athleteRabbitCoachRecommendations).toHaveLength(0)
    expect(store.state.rabbitCoachRecommendations).toHaveLength(1)
  })

  it('keeps Rabbit measurement logs athlete-scoped', () => {
    const store = useTrainingStore()
    store.switchAthlete('rabbit')
    store.addRabbitMeasurementLog({ date: '2026-06-10', hipGluteInches: 38, waistInches: 28, progressPhotoReference: 'June album' })
    store.switchAthlete('oscar')

    expect(store.athleteRabbitMeasurementLogs).toHaveLength(0)
    expect(store.state.rabbitMeasurementLogs[0]).toMatchObject({ athleteId: 'rabbit', hipGluteInches: 38 })
  })

  it('manages athlete-private custom exercises', () => {
    const store = useTrainingStore()
    store.switchAthlete('rabbit')
    store.addCustomExercise({ name: 'Rabbit Glute Press', category: 'accessory', muscleGroups: ['glutes'], description: 'Private movement', cues: ['Drive'] })
    const custom = store.state.customExercises[0]

    store.updateCustomExercise(custom.id, { name: 'Rabbit Glute Press Updated', category: 'accessory', muscleGroups: ['glutes'], description: 'Private movement', cues: ['Drive'] })
    store.switchAthlete('oscar')

    expect(store.athleteExerciseLibrary.some((exercise) => exercise.id === custom.id)).toBe(false)
    expect(store.state.customExercises[0].name).toBe('Rabbit Glute Press Updated')
  })

  it('swaps enrollment exercises while preserving prescriptions', () => {
    const store = useTrainingStore()
    store.switchAthlete('rabbit')
    const workout = store.workouts[0]
    const originalSetIds = workout.exercises[0].sets.map((set) => set.id)

    store.replaceWorkoutExercise(1, workout.id, 0, 'hip-thrust')

    expect(workout.exercises[0].exerciseId).toBe('hip-thrust')
    expect(workout.exercises[0].sets.map((set) => set.id)).toEqual(originalSetIds)
    expect(workout.blocks?.[0].exercises[0].exerciseId).toBe('hip-thrust')
  })

  it('creates independent bodybuilding and powerbuilding athletes', () => {
    const store = useTrainingStore()
    const bodybuildingId = store.createAthlete({ displayName: 'Taylor', age: 34, starter: 'bodybuilding', startedAt: '2026-06-11' })

    expect(store.activeAthlete.id).toBe(bodybuildingId)
    expect(store.isBodybuildingAthlete).toBe(true)
    expect(store.activeEnrollment.program.durationWeeks).toBe(1)
    expect(store.activeAthlete.capabilities.nutritionTracking).toBe(false)

    const powerbuildingId = store.createAthlete({ displayName: 'Taylor', age: 35, starter: 'powerbuilding', startedAt: '2026-06-11' })

    expect(powerbuildingId).toBe('taylor-2')
    expect(store.isBodybuildingAthlete).toBe(false)
    expect(store.activeEnrollment.program.durationWeeks).toBe(16)
    expect(store.strengthGoals).toHaveLength(2)
  })

  it('stores bodybuilding measurements and recommendations under the created athlete', () => {
    const store = useTrainingStore()
    const athleteId = store.createAthlete({ displayName: 'Jordan', age: 30, starter: 'bodybuilding', startedAt: '2026-06-11' })
    store.addRabbitMeasurementLog({ date: '2026-06-11', hipGluteInches: 40 })
    store.addRabbitCoachRecommendation({ id: 'recommendation', athleteId: 'rabbit', generatedAt: '2026-06-11', readiness: 'green', summary: 'Continue', adherenceAdjustment: 'Continue', recoveryAdjustment: 'Continue' })

    expect(store.state.rabbitMeasurementLogs[0].athleteId).toBe(athleteId)
    expect(store.state.rabbitCoachRecommendations[0].athleteId).toBe(athleteId)
  })

  it('keeps complete weekly coach reports athlete-scoped', () => {
    const store = useTrainingStore()
    store.addWeeklyCoachReport({ id: 'report', athleteId: 'oscar', generatedAt: '2026-06-11', summary: 'Continue', readiness: { score: 80, readiness: 'green', reasons: [] }, adherencePercent: 100, recommendations: [] })
    store.switchAthlete('rabbit')

    expect(store.athleteWeeklyCoachReports).toHaveLength(0)
    expect(store.state.weeklyCoachReports).toHaveLength(1)
  })
})
