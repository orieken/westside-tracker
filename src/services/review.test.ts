import { describe, expect, it } from 'vitest'

import { generateOscarCoachRecommendation } from '@/services/coach'
import { calculateReadiness } from '@/services/readiness'
import { createThreeWeekReview } from '@/services/review'
import type { WeeklyCheckIn } from '@/types/training'

const checkIn = (weekNumber: number, overrides: Partial<WeeklyCheckIn> = {}): WeeklyCheckIn => ({
  id: `${weekNumber}`,
  athleteId: 'oscar',
  weekNumber,
  date: `2026-06-${String(weekNumber).padStart(2, '0')}`,
  bodyweight: 230,
  sleepAverage: 8,
  soreness: 2,
  hipPain: 0,
  backPain: 0,
  motivation: 9,
  rightCalfRaises: 10 + weekNumber,
  pullupsMax: 5 + weekNumber,
  cardioMinutes: 60,
  ...overrides,
})

describe('readiness and review services', () => {
  it('returns deterministic readiness bands and reasons', () => {
    expect(calculateReadiness(checkIn(1), 100).readiness).toBe('green')
    const poor = calculateReadiness(checkIn(1, { sleepAverage: 4, soreness: 8, hipPain: 7, motivation: 3 }), 40)
    expect(poor.readiness).toBe('red')
    expect(poor.reasons.length).toBeGreaterThan(1)
  })

  it('prioritizes safe worsening-pain coaching language', () => {
    const recommendation = generateOscarCoachRecommendation({ readiness: calculateReadiness(checkIn(1), 100), cardioCompliance: 100, painWorsening: true, calfPlateau: false, weightStall: false })
    expect(recommendation.safetyWarning).toContain('qualified professional')
  })

  it('creates a deload review when pain worsens', () => {
    const review = createThreeWeekReview('oscar', [checkIn(1), checkIn(2), checkIn(3, { hipPain: 5 })], [], 100)
    expect(review.decision).toBe('deload')
    expect(review.recommendation.safetyWarning).toBeDefined()
  })
})
