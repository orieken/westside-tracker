import type { NutritionLog, NutritionTargets } from '@/types/training'

export const oscarNutritionTargets: NutritionTargets = {
  calorieMin: 2500,
  calorieMax: 2700,
  proteinMin: 275,
  proteinMax: 300,
  carbMin: 175,
  carbMax: 225,
  fatMin: 60,
  fatMax: 80,
  weeklyDeficitTarget: 500,
}

export function calculateAverageBodyweight(logs: NutritionLog[]) {
  const values = logs.flatMap((log) => (log.bodyweight === undefined ? [] : [log.bodyweight]))
  return values.length ? Math.round((values.reduce((total, value) => total + value, 0) / values.length) * 10) / 10 : undefined
}

export function calculateNutritionCompliance(logs: NutritionLog[], targets = oscarNutritionTargets) {
  const trackable = logs.filter((log) => log.calories !== undefined && log.proteinGrams !== undefined)
  if (!trackable.length) return 0
  const compliant = trackable.filter(
    (log) =>
      log.calories! >= targets.calorieMin &&
      log.calories! <= targets.calorieMax &&
      log.proteinGrams! >= targets.proteinMin &&
      log.proteinGrams! <= targets.proteinMax,
  ).length
  return Math.round((compliant / trackable.length) * 100)
}

export function hasBodyweightStall(logs: NutritionLog[]) {
  const values = [...logs]
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap((log) => (log.bodyweight === undefined ? [] : [log.bodyweight]))
    .slice(-14)
  return values.length >= 7 && Math.abs(values[values.length - 1] - values[0]) < 0.5
}
