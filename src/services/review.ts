import { generateOscarCoachRecommendation } from '@/services/coach'
import { hasBodyweightStall } from '@/services/nutrition'
import { calculateReadiness } from '@/services/readiness'
import type { NutritionLog, ThreeWeekReview, WeeklyCheckIn } from '@/types/training'

const trend = (start: number, end: number, unit = '') => `${end >= start ? '+' : ''}${Math.round((end - start) * 10) / 10}${unit}`

export function createThreeWeekReview(athleteId: string, checkIns: WeeklyCheckIn[], nutritionLogs: NutritionLog[], cardioCompliance: number): ThreeWeekReview {
  const recent = [...checkIns].sort((a, b) => a.weekNumber - b.weekNumber).slice(-3)
  const latest = recent[recent.length - 1]
  if (!latest) throw new Error('A weekly check-in is required before generating a review.')
  const readiness = calculateReadiness(latest, cardioCompliance)
  const painWorsening = recent.length >= 2 && (latest.hipPain > recent[0].hipPain || latest.backPain > recent[0].backPain)
  const calfPlateau = recent.length >= 3 && latest.rightCalfRaises <= recent[0].rightCalfRaises
  const recommendation = generateOscarCoachRecommendation({ readiness, cardioCompliance, painWorsening, calfPlateau, weightStall: hasBodyweightStall(nutritionLogs) })
  const decision = readiness.readiness === 'red' || painWorsening ? 'deload' : readiness.readiness === 'yellow' || cardioCompliance < 70 || calfPlateau ? 'reduce_volume' : 'continue'
  return {
    id: crypto.randomUUID(),
    athleteId,
    endingWeek: latest.weekNumber,
    createdAt: new Date().toISOString(),
    decision,
    readiness,
    bodyweightTrend: recent[0].bodyweight !== undefined && latest.bodyweight !== undefined ? trend(recent[0].bodyweight, latest.bodyweight, ' lb') : 'Not tracked',
    pullupTrend: trend(recent[0].pullupsMax, latest.pullupsMax),
    hipStatus: painWorsening ? 'Pain worsened across the review window.' : 'No worsening hip-pain trend.',
    calfStatus: calfPlateau ? 'Right calf progress plateaued.' : 'Right calf is improving.',
    cardioCompliance,
    recommendation,
  }
}
