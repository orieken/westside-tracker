import { describe, expect, it } from 'vitest'

import { calculateAverageZone2HeartRate, calculateConditioningCompliance, getConditioningTarget } from '@/services/conditioning'
import { calculateAverageBodyweight, calculateNutritionCompliance, hasBodyweightStall } from '@/services/nutrition'
import { getPullupProgress } from '@/services/pullups'
import { calculateRightSideRatio, getPainWarning, hasRehabPlateau } from '@/services/rehab'
import type { ConditioningLog, NutritionLog, PullupProgressLog, RehabLog } from '@/types/training'

describe('Phase 4 tracking services', () => {
  it('resolves progressive bike and ruck targets', () => {
    expect(getConditioningTarget(1, 'bike')?.durationMinutes).toBe(30)
    expect(getConditioningTarget(14, 'ruck')?.ruckWeight).toBe(20)
  })

  it('calculates conditioning compliance and average heart rate', () => {
    const logs = [
      { id: '1', athleteId: 'oscar', weekNumber: 1, date: '2026-06-10', modality: 'bike', durationMinutes: 30, averageHeartRate: 120 },
      { id: '2', athleteId: 'oscar', weekNumber: 1, date: '2026-06-11', modality: 'bike', durationMinutes: 30, averageHeartRate: 130 },
    ] satisfies ConditioningLog[]
    expect(calculateConditioningCompliance(logs, 1, 'bike')).toBe(100)
    expect(calculateAverageZone2HeartRate(logs)).toBe(125)
  })

  it('calculates rehab symmetry and safe pain warnings', () => {
    const base = { athleteId: 'oscar', calfRaiseReps: { left: 10, right: 8 }, gluteBridgeHoldSeconds: { left: 30, right: 25 }, singleLegBalanceSeconds: { left: 30, right: 20 }, hipRotationNotes: '' }
    const logs = [
      { ...base, id: '1', date: '2026-06-08', backPain: 1, hipPain: 1 },
      { ...base, id: '2', date: '2026-06-09', backPain: 2, hipPain: 1 },
      { ...base, id: '3', date: '2026-06-10', backPain: 3, hipPain: 1 },
    ] satisfies RehabLog[]
    expect(calculateRightSideRatio(logs[0].calfRaiseReps)).toBe(80)
    expect(hasRehabPlateau(logs, (log) => log.calfRaiseReps)).toBe(true)
    expect(getPainWarning(logs)).toContain('qualified professional')
  })

  it('calculates pullup target progress', () => {
    const logs = [
      { id: '1', athleteId: 'oscar', date: '2026-06-01', strictReps: 5 },
      { id: '2', athleteId: 'oscar', date: '2026-06-10', strictReps: 7 },
    ] satisfies PullupProgressLog[]
    expect(getPullupProgress(logs)).toMatchObject({ latest: 7, best: 7, change: 2, percent: 70 })
  })

  it('calculates nutrition compliance, weight averages, and stalls', () => {
    const logs = Array.from({ length: 7 }, (_, index) => ({ id: `${index}`, athleteId: 'oscar', date: `2026-06-${String(index + 1).padStart(2, '0')}`, bodyweight: 230, calories: 2600, proteinGrams: 285, trainingDay: true })) satisfies NutritionLog[]
    expect(calculateAverageBodyweight(logs)).toBe(230)
    expect(calculateNutritionCompliance(logs)).toBe(100)
    expect(hasBodyweightStall(logs)).toBe(true)
  })
})
