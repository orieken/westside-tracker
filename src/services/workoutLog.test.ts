import { describe, expect, it } from 'vitest'

import { createSeedTrainingState } from '@/data/seed'
import { calculateWorkoutVolume, createWorkoutLog, estimatedOneRepMax, topSet } from './workoutLog'

describe('workout log service', () => {
  it('creates an immutable prescription snapshot for Oscar', () => {
    const state = createSeedTrainingState()
    const enrollment = state.programEnrollments.find((item) => item.athleteId === 'oscar')!
    const workout = enrollment.program.weeks[0].workouts[0]

    const log = createWorkoutLog('oscar', enrollment, 1, workout, '2026-06-10')
    workout.title = 'Edited future template'

    expect(log.athleteId).toBe('oscar')
    expect(log.titleSnapshot).toBe('Max Effort Bench + Chest + Triceps + Zone 2')
    expect(log.exercises[0].exerciseName).toBe('Band Pull Apart')
    expect(log.exercises[0].blockTitle).toBe('Shoulder Prep + Bench Warmup')
  })

  it('creates a Rabbit hypertrophy workout snapshot', () => {
    const state = createSeedTrainingState()
    const enrollment = state.programEnrollments.find((item) => item.athleteId === 'rabbit')!

    const log = createWorkoutLog('rabbit', enrollment, 1, enrollment.program.weeks[0].workouts[0])

    expect(log.titleSnapshot).toBe('Glute Strength + Lengthened Position')
    expect(log.exercises.map((exercise) => exercise.exerciseName)).toContain('Frog Pump')
    expect(log.exercises.find((exercise) => exercise.exerciseName === 'Hip Thrust')).toMatchObject({
      blockTitle: 'Barbell Hip Thrust',
      intensity: 'RPE 7-8',
      rest: '2-3 min',
    })
  })

  it('calculates volume, top set, and estimated one rep max', () => {
    const state = createSeedTrainingState()
    const enrollment = state.programEnrollments[0]
    const log = createWorkoutLog('oscar', enrollment, 1, enrollment.program.weeks[0].workouts[0])
    Object.assign(log.exercises[0].sets[0], { completed: true, actualReps: 3, weight: 300 })
    Object.assign(log.exercises[0].sets[1], { completed: true, actualReps: 1, weight: 335 })

    expect(calculateWorkoutVolume(log)).toBe(1235)
    expect(topSet(log)?.weight).toBe(335)
    expect(estimatedOneRepMax(topSet(log)!)).toBe(346)
  })
})
