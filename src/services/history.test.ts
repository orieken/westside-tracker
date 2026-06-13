import { describe, expect, it } from 'vitest'

import { bodyweightTrend, exerciseEstimatedMaxTrend, rabbitGluteSetTrend, summarizeWorkoutHistory } from '@/services/history'
import type { WorkoutLog } from '@/types/training'

function workout(date: string, exerciseId = 'hip-thrust', completed = true): WorkoutLog {
  return {
    id: date,
    athleteId: 'rabbit',
    programEnrollmentId: 'rabbit',
    resolvedWeek: 1,
    workoutDayId: 'rabbit-glute-strength',
    date,
    titleSnapshot: 'Workout',
    dayLabelSnapshot: 'DAY 1',
    focusSnapshot: 'accessory',
    exercises: [{ id: 'exercise', exerciseId, exerciseName: 'Exercise', sets: [{ id: 'set', prescriptionSetId: 'set', plannedReps: 10, actualReps: 10, weight: 100, completed }] }],
    durationMinutes: 60,
    pain: { back: 0, hip: 0, elbowShoulder: 0 },
    completed,
    createdAt: '',
    updatedAt: '',
  }
}

describe('training history services', () => {
  it('builds exercise performance and bodyweight trends', () => {
    expect(exerciseEstimatedMaxTrend([workout('2026-06-10')], ['hip-thrust'])[0].value).toBe(133)
    expect(bodyweightTrend([{ id: '1', athleteId: 'rabbit', date: '2026-06-10', bodyweight: 130, trainingDay: true }])).toHaveLength(1)
  })

  it('summarizes completed history and weekly Rabbit glute sets', () => {
    expect(summarizeWorkoutHistory([workout('2026-06-10'), workout('2026-06-11', 'hip-thrust', false)])).toMatchObject({ total: 2, completed: 1, minutes: 60, volume: 1000 })
    expect(rabbitGluteSetTrend([workout('2026-06-10'), workout('2026-06-11')])[0].value).toBe(2)
  })
})
