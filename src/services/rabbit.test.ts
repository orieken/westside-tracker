import { describe, expect, it } from 'vitest'

import { generateRabbitCoachRecommendation } from '@/services/coach'
import { calculateRabbitAdherence, calculateRabbitLowerBodyVolume, calculateRabbitWeeklySets, getRabbitLiftTrend, getRabbitMeasurementTrend, getRabbitSplitCategory, rabbitVolumeTargets } from '@/services/rabbit'
import type { ReadinessResult, RabbitMeasurementLog, WorkoutLog } from '@/types/training'

function log(workoutDayId: string, completed = true, weight = 100): WorkoutLog {
  return {
    id: workoutDayId,
    athleteId: 'rabbit',
    programEnrollmentId: 'rabbit-split-enrollment',
    resolvedWeek: 1,
    workoutDayId,
    date: '2026-06-10',
    titleSnapshot: workoutDayId,
    dayLabelSnapshot: 'DAY',
    focusSnapshot: 'accessory',
    exercises: [{ id: 'exercise', exerciseId: 'exercise', exerciseName: 'Exercise', sets: [{ id: 'set', prescriptionSetId: 'set', plannedReps: 10, actualReps: 10, weight, completed }] }],
    pain: { back: 0, hip: 0, elbowShoulder: 0 },
    completed,
    createdAt: '',
    updatedAt: '',
  }
}

describe('Rabbit feature services', () => {
  it('classifies the recurring split and calculates core adherence', () => {
    const logs = [log('rabbit-glute-strength'), log('rabbit-upper-shape'), log('rabbit-quad-glute'), log('rabbit-glute-pump')]
    expect(getRabbitSplitCategory('rabbit-glute-pump')).toBe('glute_hamstrings')
    expect(calculateRabbitAdherence(logs)).toMatchObject({ completedRequired: 4, totalRequired: 4, percent: 100 })
  })

  it('calculates lower-body volume without upper or optional sessions', () => {
    const logs = [log('rabbit-glute-strength'), log('rabbit-upper-shape'), log('rabbit-quad-glute')]
    expect(calculateRabbitLowerBodyVolume(logs)).toBe(2000)
  })

  it('keeps Rabbit coaching general and prioritizes safety', () => {
    const readiness: ReadinessResult = { score: 50, readiness: 'red', reasons: [] }
    const recommendation = generateRabbitCoachRecommendation({ readiness, adherencePercent: 50, conditioningEnabled: true, conditioningSessions: 0, painWorsening: true })
    expect(recommendation.athleteId).toBe('rabbit')
    expect(recommendation.safetyWarning).toContain('qualified professional')
    expect(JSON.stringify(recommendation)).not.toContain('calorie')
  })

  it('calculates weekly muscle sets and key-lift trends from completed sets', () => {
    const hipThrustLog = log('rabbit-glute-strength', true, 185)
    hipThrustLog.exercises[0].exerciseId = 'hip-thrust'
    const laterLog = log('rabbit-glute-pump', true, 205)
    laterLog.date = '2026-06-17'
    laterLog.exercises[0].exerciseId = 'hip-thrust'
    const summary = calculateRabbitWeeklySets([hipThrustLog, laterLog])

    expect(summary.glutes).toBe(2)
    expect(getRabbitLiftTrend([hipThrustLog, laterLog], 'hip-thrust')).toEqual({ latest: 205, best: 205, change: 20 })
  })

  it('uses the specialized weekly volume targets and excludes untracked glute movements', () => {
    const rdlLog = log('rabbit-glute-strength')
    rdlLog.exercises[0].exerciseId = 'romanian-deadlift'

    expect(rabbitVolumeTargets.glutes).toEqual({ min: 30, max: 40 })
    expect(rabbitVolumeTargets.quads).toEqual({ min: 18, max: 20 })
    expect(calculateRabbitWeeklySets([rdlLog]).glutes).toBe(0)
  })

  it('calculates measurement trends without requiring bodyweight', () => {
    const logs: RabbitMeasurementLog[] = [
      { id: '1', athleteId: 'rabbit', date: '2026-06-01', hipGluteInches: 38, waistInches: 28 },
      { id: '2', athleteId: 'rabbit', date: '2026-06-10', hipGluteInches: 38.5, waistInches: 27.8, progressPhotoReference: 'June album' },
    ]

    expect(getRabbitMeasurementTrend(logs, 'hipGluteInches')).toEqual({ latest: 38.5, change: 0.5 })
    expect(getRabbitMeasurementTrend(logs, 'waistInches')).toEqual({ latest: 27.8, change: -0.2 })
  })

  it('uses glute volume and waist trends in Rabbit coaching', () => {
    const readiness: ReadinessResult = { score: 80, readiness: 'green', reasons: [] }
    const lowVolume = generateRabbitCoachRecommendation({ readiness, adherencePercent: 100, conditioningEnabled: true, conditioningSessions: 1, painWorsening: false, gluteSets: 10, waistChange: 0 })
    const waistRise = generateRabbitCoachRecommendation({ readiness, adherencePercent: 100, conditioningEnabled: true, conditioningSessions: 1, painWorsening: false, gluteSets: 20, waistChange: 1.2 })
    const progressing = generateRabbitCoachRecommendation({ readiness, adherencePercent: 100, conditioningEnabled: true, conditioningSessions: 1, painWorsening: false, gluteSets: 32, waistChange: 0.1, strengthIncreasing: true })

    expect(lowVolume.adherenceAdjustment).toContain('2-4')
    expect(waistRise.summary).toContain('Waist measurement')
    expect(progressing.summary).toContain('continue the current plan')
  })
})
