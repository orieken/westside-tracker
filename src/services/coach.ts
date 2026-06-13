import { calculateConditioningCompliance } from '@/services/conditioning'
import { hasBodyweightStall } from '@/services/nutrition'
import { calculateRabbitAdherence, calculateRabbitWeeklySets, getRabbitMeasurementTrend } from '@/services/rabbit'
import { calculateReadiness } from '@/services/readiness'
import { hasRehabPlateau } from '@/services/rehab'
import type { CoachRecommendation, OscarCoachRecommendation, RabbitCoachRecommendation, ReadinessResult, TrainingState, WeeklyCoachReport, WorkoutLog } from '@/types/training'

export interface CoachAgentService {
  generateWeeklyReport(state: TrainingState): Promise<WeeklyCoachReport>
}

export class DeterministicCoachAgentService implements CoachAgentService {
  async generateWeeklyReport(state: TrainingState): Promise<WeeklyCoachReport> {
    return generateWeeklyCoachReport(state, state.activeAthleteId)
  }
}

const recommendation = (title: string, rationale: string, priority: CoachRecommendation['priority']): CoachRecommendation => ({ id: crypto.randomUUID(), title, rationale, priority })

function worseningPain(checkIns: TrainingState['weeklyCheckIns'], logs: WorkoutLog[]) {
  const sorted = [...checkIns].sort((a, b) => a.date.localeCompare(b.date))
  if (sorted.length > 1) {
    const previous = sorted[sorted.length - 2]
    const latest = sorted[sorted.length - 1]
    if (latest.backPain > previous.backPain || latest.hipPain > previous.hipPain) return true
  }
  const recentLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date)).slice(-2)
  return recentLogs.length > 1 && Math.max(...Object.values(recentLogs[1].pain)) > Math.max(...Object.values(recentLogs[0].pain))
}

function slowBarSpeed(logs: WorkoutLog[]) {
  return [...logs].sort((a, b) => a.date.localeCompare(b.date)).slice(-2).every((log) => log.exercises.some((exercise) => exercise.sets.some((set) => set.completed && (set.barSpeedFeel === 'slow' || set.barSpeedFeel === 'grind'))))
}

export function generateWeeklyCoachReport(state: TrainingState, athleteId: string): WeeklyCoachReport {
  const athlete = state.athletes.find((item) => item.id === athleteId)
  const enrollment = state.programEnrollments.find((item) => item.athleteId === athleteId && item.status === 'active')
  if (!athlete || !enrollment) throw new Error('Active athlete enrollment is required to generate a weekly report.')
  const bodybuilding = enrollment.templateId === 'rabbit-glute-leg-bodybuilding' || enrollment.program.durationWeeks === 1
  const logs = state.workoutLogs.filter((log) => log.athleteId === athleteId)
  const weekLogs = logs.filter((log) => log.resolvedWeek === enrollment.activeWeek)
  const checkIns = state.weeklyCheckIns.filter((log) => log.athleteId === athleteId)
  const sortedCheckIns = [...checkIns].sort((a, b) => a.date.localeCompare(b.date))
  const latestCheckIn = sortedCheckIns[sortedCheckIns.length - 1]
  const adherencePercent = bodybuilding
    ? calculateRabbitAdherence(weekLogs).percent
    : Math.round((weekLogs.filter((log) => log.completed).length / Math.max(enrollment.program.weeks.find((week) => week.weekNumber === enrollment.activeWeek)?.workouts.length ?? 1, 1)) * 100)
  const readiness = latestCheckIn
    ? calculateReadiness(latestCheckIn, adherencePercent)
    : { score: adherencePercent, readiness: adherencePercent >= 75 ? 'green' as const : adherencePercent >= 55 ? 'yellow' as const : 'red' as const, reasons: ['No weekly check-in is available; readiness is based on training adherence only.'] }
  const painWorsening = worseningPain(checkIns, logs)
  const recommendations: CoachRecommendation[] = []

  if (painWorsening) recommendations.push(recommendation('Reduce painful work and reassess', 'Pain is trending upward. Reduce load or stop painful movements and consult a qualified professional if symptoms persist or worsen.', 'high'))
  if (readiness.readiness === 'red') recommendations.push(recommendation('Reduce weekly volume by about 20%', 'Readiness is red, so lower fatigue while preserving the most important sessions.', 'high'))
  else if (readiness.readiness === 'yellow') recommendations.push(recommendation('Keep effort conservative', 'Readiness is yellow. Avoid grinders and monitor recovery throughout the week.', 'medium'))

  if (adherencePercent < 70) recommendations.push(recommendation('Prioritize essential sessions', `Current adherence is ${adherencePercent}%. Simplify the week before adding optional work.`, 'high'))

  if (bodybuilding) {
    const gluteSets = calculateRabbitWeeklySets(weekLogs).glutes
    const measurements = state.rabbitMeasurementLogs.filter((log) => log.athleteId === athleteId)
    const waistChange = getRabbitMeasurementTrend(measurements, 'waistInches').change
    if (!painWorsening && readiness.readiness === 'green' && gluteSets < 30) recommendations.push(recommendation('Add 2–4 quality glute sets', `Weekly glute volume is ${gluteSets} sets, below the 30-set target.`, 'medium'))
    if (gluteSets > 40) recommendations.push(recommendation('Trim glute volume', `Weekly glute volume is ${gluteSets} sets, above the 40-set ceiling. Protect recovery and exercise quality.`, 'medium'))
    if (waistChange >= 1) recommendations.push(recommendation('Review optional cardio and nutrition', `Waist measurement increased ${waistChange} inches across the logged trend. Keep scale weight optional.`, 'medium'))
    if (!recommendations.length) recommendations.push(recommendation('Continue the current plan', 'Glute volume, adherence, and recovery signals support continued double progression.', 'low'))
  } else {
    const conditioning = state.conditioningLogs.filter((log) => log.athleteId === athleteId)
    const cardioCompliance = calculateConditioningCompliance(conditioning, enrollment.activeWeek, 'bike')
    const nutrition = state.nutritionLogs.filter((log) => log.athleteId === athleteId)
    const rehab = state.rehabLogs.filter((log) => log.athleteId === athleteId)
    if (cardioCompliance < 70) recommendations.push(recommendation('Hold conditioning progression', `Bike compliance is ${cardioCompliance}%. Repeat the current target before progressing.`, 'medium'))
    if (hasBodyweightStall(nutrition)) recommendations.push(recommendation('Review nutrition target', 'Bodyweight has stalled across the recent nutrition logs. Consider a small calorie adjustment if the stall persists.', 'medium'))
    if (hasRehabPlateau(rehab, (log) => log.calfRaiseReps)) recommendations.push(recommendation('Review right-calf rehab', 'Right-calf performance has plateaued across the recent checks.', 'medium'))
    if (slowBarSpeed(logs)) recommendations.push(recommendation('Reduce dynamic-effort percentage by 5%', 'Bar speed was slow or grinding across the last two logged sessions.', 'medium'))
    if (!recommendations.length) recommendations.push(recommendation('Continue the current plan', 'Training, recovery, and conditioning signals support the planned progression.', 'low'))
  }

  const highest = recommendations.some((item) => item.priority === 'high') ? 'Recovery and safety take priority this week.' : recommendations.some((item) => item.priority === 'medium') ? 'Make the targeted adjustments, then reassess next week.' : 'Current signals support continuing the plan.'
  return { id: crypto.randomUUID(), athleteId, generatedAt: new Date().toISOString(), summary: highest, readiness, adherencePercent, recommendations }
}

export function generateOscarCoachRecommendation(input: {
  readiness: ReadinessResult
  cardioCompliance: number
  painWorsening: boolean
  calfPlateau: boolean
  weightStall: boolean
}): OscarCoachRecommendation {
  const safetyWarning = input.painWorsening
    ? 'Pain is worsening. Reduce load and consult a qualified professional if it persists or worsens.'
    : undefined
  return {
    readiness: input.readiness.readiness,
    summary: safetyWarning ?? (input.readiness.readiness === 'green' ? 'Recovery supports continuing the current plan.' : 'Recovery signals support a more conservative week.'),
    benchAdjustment: input.readiness.readiness === 'red' ? 'Reduce accessory volume by about 20%.' : 'Continue the current bench progression.',
    deadliftAdjustment: input.painWorsening ? 'Reduce lower-body fatigue and avoid forcing painful work.' : 'Continue the current deadlift progression.',
    conditioningAdjustment: input.cardioCompliance < 70 ? 'Keep the current conditioning target unchanged until compliance improves.' : 'Continue the planned progression.',
    rehabAdjustment: input.calfPlateau ? 'Right calf progress has plateaued across three checks; flag it for review.' : 'Continue bilateral tracking.',
    nutritionAdjustment: input.weightStall ? 'If the two-week stall persists, consider reducing daily calories by 150–200.' : 'Continue current nutrition targets.',
    safetyWarning,
  }
}

export function generateRabbitCoachRecommendation(input: {
  readiness: ReadinessResult
  adherencePercent: number
  conditioningEnabled: boolean
  conditioningSessions: number
  painWorsening: boolean
  gluteSets?: number
  waistChange?: number
  strengthIncreasing?: boolean
}): RabbitCoachRecommendation {
  const safetyWarning = input.painWorsening
    ? 'Pain is worsening. Reduce load and consult a qualified professional if it persists or worsens.'
    : undefined
  return {
    id: crypto.randomUUID(),
    athleteId: 'rabbit',
    generatedAt: new Date().toISOString(),
    readiness: input.readiness.readiness,
    summary: safetyWarning ?? (input.readiness.readiness === 'green' ? 'Recovery supports the recurring split.' : 'Use a recovery-first approach this week.'),
    adherenceAdjustment: input.adherencePercent < 75
      ? 'Simplify the week around three core training days before adding optional work.'
      : input.gluteSets !== undefined && input.gluteSets < 30
        ? 'Glute volume is below target; add 2-4 quality glute accessory sets if recovery is good.'
        : 'Core split adherence and glute volume are on track.',
    recoveryAdjustment: input.readiness.readiness === 'red' ? 'Reduce lower-body volume by about 20% and emphasize recovery.' : input.readiness.readiness === 'yellow' ? 'Keep effort conservative and monitor recovery.' : 'Continue the planned workload.',
    conditioningAdjustment: input.conditioningEnabled ? (input.conditioningSessions ? 'Optional conditioning is supporting the plan.' : 'Conditioning is optional; add it only if recovery remains good.') : undefined,
    ...(!safetyWarning && input.waistChange !== undefined && input.waistChange >= 1
      ? { summary: 'Waist measurement rose quickly; review nutrition and optional cardio while keeping bodyweight optional.' }
      : input.readiness.readiness === 'green' && input.strengthIncreasing && (input.waistChange ?? 0) <= 0.25
        ? { summary: 'Strength and glute volume are progressing while waist measurements remain stable; continue the current plan.' }
        : {}),
    safetyWarning,
  }
}
