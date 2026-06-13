import { generateProgram } from '@/program/programGenerator'
import { generateRabbitProgram } from '@/program/rabbitProgramGenerator'
import type { MultiAthleteState, ProgramTemplate } from '@/types/training'

const oscarCapabilities = {
  strengthTracking: true,
  bodyCompositionTracking: true,
  nutritionTracking: true,
  conditioningTracking: true,
  pullupTracking: true,
  rehabTracking: true,
  threeWeekReviews: true,
}

const rabbitCapabilities = {
  strengthTracking: false,
  bodyCompositionTracking: true,
  nutritionTracking: false,
  conditioningTracking: true,
  pullupTracking: false,
  rehabTracking: false,
  threeWeekReviews: false,
}

export function createSeedTrainingState(startedAt = '2026-06-10'): MultiAthleteState {
  const oscarProgram = generateProgram(startedAt)
  const rabbitProgram = generateRabbitProgram(startedAt)
  const templates: ProgramTemplate[] = [
    { id: 'oscar-v2-powerbuilding', name: oscarProgram.name, version: '2.0', durationMode: 'fixed_block', durationWeeks: 16, weeks: structuredClone(oscarProgram.weeks) },
    { id: 'rabbit-glute-leg-bodybuilding', name: rabbitProgram.name, version: '1.0', durationMode: 'recurring_split', weeks: structuredClone(rabbitProgram.weeks) },
  ]

  return {
    schemaVersion: 3,
    activeAthleteId: 'oscar',
    athletes: [
      { id: 'oscar', displayName: 'Strength Athlete', age: 30, sex: 'unspecified', capabilities: oscarCapabilities, preferences: { bodyweightTrackingEnabled: true, units: 'imperial' } },
      { id: 'rabbit', displayName: 'Bodybuilding Athlete', age: 30, sex: 'unspecified', capabilities: rabbitCapabilities, preferences: { bodyweightTrackingEnabled: false, units: 'imperial' } },
    ],
    goals: [
      { id: 'oscar-bench', athleteId: 'oscar', name: 'Bench 405', category: 'strength', startingValue: 315, targetValue: 405, targetWeek: 16, unit: 'lb', active: true },
      { id: 'oscar-deadlift', athleteId: 'oscar', name: 'Deadlift 475', category: 'strength', startingValue: 405, targetValue: 475, targetWeek: 16, unit: 'lb', active: true },
      { id: 'oscar-pullups', athleteId: 'oscar', name: 'Strict Pullups', category: 'performance', startingValue: 5, targetRange: { min: 10, max: 12 }, targetWeek: 16, active: true },
      { id: 'rabbit-glutes', athleteId: 'rabbit', name: 'Build glutes', category: 'hypertrophy', active: true },
      { id: 'rabbit-legs', athleteId: 'rabbit', name: 'Build legs', category: 'hypertrophy', active: true },
      { id: 'rabbit-lean', athleteId: 'rabbit', name: 'Stay lean', category: 'body_composition', active: true },
    ],
    strengthGoals: [
      { athleteId: 'oscar', lift: 'bench', trainingMax: 315, target: 405, unit: 'lb' },
      { athleteId: 'oscar', lift: 'deadlift', trainingMax: 405, target: 475, unit: 'lb' },
    ],
    programTemplates: templates,
    programEnrollments: [
      { id: 'oscar-v2-enrollment', athleteId: 'oscar', templateId: 'oscar-v2-powerbuilding', name: oscarProgram.name, startedAt, activeWeek: 1, status: 'active', program: oscarProgram },
      { id: 'rabbit-split-enrollment', athleteId: 'rabbit', templateId: 'rabbit-glute-leg-bodybuilding', name: rabbitProgram.name, startedAt, activeWeek: 1, status: 'active', program: rabbitProgram },
    ],
    workoutLogs: [],
    cardioSessions: [],
    recoveryEntries: [],
    nutritionEntries: [],
    gluteActivationEntries: [],
    weeklyReviews: [],
    conditioningLogs: [],
    rehabLogs: [],
    pullupLogs: [],
    nutritionLogs: [],
    weeklyCheckIns: [],
    threeWeekReviews: [],
    rabbitCoachRecommendations: [],
    rabbitMeasurementLogs: [],
    customExercises: [],
    weeklyCoachReports: [],
  }
}

export const seedTrainingState = createSeedTrainingState()
