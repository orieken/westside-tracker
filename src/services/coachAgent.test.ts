import { describe, expect, it } from 'vitest'

import { createSeedTrainingState } from '@/data/seed'
import { generateWeeklyCoachReport } from '@/services/coach'
import { createWorkoutLog } from '@/services/workoutLog'

describe('weekly coach agent', () => {
  it('generates a bodybuilding report with volume and adherence guidance', () => {
    const state = createSeedTrainingState()
    const report = generateWeeklyCoachReport(state, 'rabbit')

    expect(report.athleteId).toBe('rabbit')
    expect(report.adherencePercent).toBe(0)
    expect(report.recommendations.some((item) => item.title === 'Prioritize essential sessions')).toBe(true)
  })

  it('prioritizes worsening pain for powerbuilding athletes', () => {
    const state = createSeedTrainingState()
    state.weeklyCheckIns.push(
      { id: '1', athleteId: 'oscar', weekNumber: 1, date: '2026-06-01', sleepAverage: 8, soreness: 2, hipPain: 1, backPain: 1, motivation: 8, rightCalfRaises: 10, pullupsMax: 5, cardioMinutes: 60 },
      { id: '2', athleteId: 'oscar', weekNumber: 1, date: '2026-06-08', sleepAverage: 8, soreness: 2, hipPain: 5, backPain: 1, motivation: 8, rightCalfRaises: 11, pullupsMax: 6, cardioMinutes: 60 },
    )

    const report = generateWeeklyCoachReport(state, 'oscar')

    expect(report.summary.toLowerCase()).toContain('safety')
    expect(report.recommendations[0]).toMatchObject({ title: 'Reduce painful work and reassess', priority: 'high' })
  })

  it('reduces dynamic-effort percentage after two slow sessions', () => {
    const state = createSeedTrainingState()
    const enrollment = state.programEnrollments.find((item) => item.athleteId === 'oscar')!
    for (const workout of enrollment.program.weeks[0].workouts.slice(0, 2)) {
      const log = createWorkoutLog('oscar', enrollment, 1, workout)
      Object.assign(log.exercises[0].sets[0], { completed: true, barSpeedFeel: 'slow', weight: 100, actualReps: 3 })
      state.workoutLogs.push(log)
    }

    const report = generateWeeklyCoachReport(state, 'oscar')

    expect(report.recommendations.some((item) => item.title.includes('dynamic-effort'))).toBe(true)
  })
})
