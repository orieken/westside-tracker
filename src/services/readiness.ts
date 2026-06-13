import type { ReadinessResult, WeeklyCheckIn } from '@/types/training'

const clamp = (value: number) => Math.max(0, Math.min(100, value))

export function calculateReadiness(checkIn: WeeklyCheckIn, workoutCompliance = 100): ReadinessResult {
  const sleep = clamp((checkIn.sleepAverage / 8) * 100)
  const soreness = clamp(100 - checkIn.soreness * 10)
  const pain = clamp(100 - Math.max(checkIn.hipPain, checkIn.backPain) * 10)
  const motivation = clamp(checkIn.motivation * 10)
  const score = Math.round(sleep * 0.3 + soreness * 0.15 + pain * 0.25 + motivation * 0.15 + clamp(workoutCompliance) * 0.15)
  const readiness = score >= 75 ? 'green' : score >= 55 ? 'yellow' : 'red'
  const reasons = [
    ...(sleep < 75 ? ['Sleep is below the recovery target.'] : []),
    ...(soreness < 70 ? ['Soreness is elevated.'] : []),
    ...(pain < 70 ? ['Hip or back pain is elevated.'] : []),
    ...(workoutCompliance < 70 ? ['Training or conditioning compliance is below 70%.'] : []),
  ]
  return { score, readiness, reasons: reasons.length ? reasons : ['Recovery signals support the planned workload.'] }
}
