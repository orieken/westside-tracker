import { describe, expect, it } from 'vitest'

import { createSeedTrainingState } from '@/data/seed'
import { TRAINING_SCHEMA_VERSION, TRAINING_STORAGE_KEY, trainingPersistenceService } from './trainingPersistence'

describe('training persistence service', () => {
  it('migrates version two state into Oscar scope and seeds Rabbit', () => {
    const seed = createSeedTrainingState()
    const oscar = seed.programEnrollments.find((item) => item.athleteId === 'oscar')!
    oscar.program.weeks[0].workouts[0].completed = true

    window.localStorage.setItem(
      TRAINING_STORAGE_KEY,
      JSON.stringify({
        version: 2,
        state: {
          profile: { id: 'local-user', name: 'Oscar Rieken', age: 50, benchTarget: 405, deadliftTarget: 500 },
          activeWeekNumber: 4,
          goals: [
            { lift: 'bench', trainingMax: 325, target: 405, unit: 'lb' },
            { lift: 'deadlift', trainingMax: 425, target: 500, unit: 'lb' },
          ],
          program: oscar.program,
          cardioSessions: [{ id: 'cardio', date: '2026-06-01', durationMinutes: 30, modality: 'bike' }],
          recoveryEntries: [{ id: 'recovery', date: '2026-06-01', sleepHours: 7, sleepQuality: 4, soreness: 2, stress: 2, motivation: 4, pain: { back: 0, hip: 0, elbowShoulder: 0 } }],
          nutritionEntries: [{ id: 'nutrition', date: '2026-06-01', trainingDay: true, bodyweight: 230 }],
          gluteActivationEntries: [{ id: 'glute', date: '2026-06-01', completed: true, hipPain: 0, backPain: 0, activationFeel: 'good' }],
          weeklyReviews: [{ weekNumber: 1, completedWorkoutIds: ['w1-mon-me-bench'], missedWorkoutIds: [] }],
        },
      }),
    )

    const state = trainingPersistenceService.load()
    const migratedOscar = state.programEnrollments.find((item) => item.athleteId === 'oscar')

    expect(state.schemaVersion).toBe(3)
    expect(state.athletes.map((athlete) => athlete.id)).toEqual(['oscar', 'rabbit'])
    expect(migratedOscar?.activeWeek).toBe(4)
    expect(migratedOscar?.program.weeks[0].workouts[0].completed).toBe(true)
    expect(state.strengthGoals.map((goal) => goal.target)).toEqual([405, 475])
    expect(state.cardioSessions[0].athleteId).toBe('oscar')
    expect(state.recoveryEntries[0].athleteId).toBe('oscar')
    expect(state.nutritionEntries[0].athleteId).toBe('oscar')
    expect(state.gluteActivationEntries[0].athleteId).toBe('oscar')
    expect(state.weeklyReviews[0].athleteId).toBe('oscar')
  })

  it('round-trips schema version three state', () => {
    const state = createSeedTrainingState()
    state.activeAthleteId = 'rabbit'

    trainingPersistenceService.save(state)

    expect(trainingPersistenceService.load().activeAthleteId).toBe('rabbit')
    expect(JSON.parse(window.localStorage.getItem(TRAINING_STORAGE_KEY) ?? '{}').schemaVersion).toBe(TRAINING_SCHEMA_VERSION)
  })

  it('upgrades unstructured current programs while preserving completion state', () => {
    const state = createSeedTrainingState()
    const oscar = state.programEnrollments.find((item) => item.athleteId === 'oscar')!
    oscar.program.weeks[0].workouts[0].blocks = undefined
    oscar.program.weeks[0].workouts[0].completed = true
    trainingPersistenceService.save(state)

    const loaded = trainingPersistenceService.load()
    const workout = loaded.programEnrollments.find((item) => item.athleteId === 'oscar')!.program.weeks[0].workouts[0]

    expect(workout.blocks?.length).toBeGreaterThan(0)
    expect(workout.completed).toBe(true)
  })

  it('upgrades older structured Rabbit details while preserving completion state', () => {
    const state = createSeedTrainingState()
    const rabbit = state.programEnrollments.find((item) => item.athleteId === 'rabbit')!
    rabbit.program.weeks[0].workouts[0].completed = true
    rabbit.program.weeks[0].workouts[0].blocks![1].title = 'Main Lift'
    trainingPersistenceService.save(state)

    const loadedRabbit = trainingPersistenceService.load().programEnrollments.find((item) => item.athleteId === 'rabbit')!
    expect(loadedRabbit.program.weeks[0].workouts[0].blocks?.[1].title).toBe('Barbell Hip Thrust')
    expect(loadedRabbit.program.weeks[0].workouts[0].exercises.some((exercise) => exercise.exerciseId === 'frog-pump')).toBe(true)
    expect(loadedRabbit.program.weeks[0].workouts[0].completed).toBe(true)
  })
})
