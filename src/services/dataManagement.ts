import type { AthletePackage, CompleteBackup, DataPreview, MultiAthleteState } from '@/types/training'

type CollisionMode = 'replace' | 'copy'

const scopedKeys = [
  'goals',
  'strengthGoals',
  'programEnrollments',
  'workoutLogs',
  'cardioSessions',
  'recoveryEntries',
  'nutritionEntries',
  'gluteActivationEntries',
  'weeklyReviews',
  'conditioningLogs',
  'rehabLogs',
  'pullupLogs',
  'nutritionLogs',
  'weeklyCheckIns',
  'threeWeekReviews',
  'rabbitCoachRecommendations',
  'rabbitMeasurementLogs',
  'customExercises',
  'weeklyCoachReports',
] as const

function clone<T>(value: T): T {
  return structuredClone(value)
}

function hasCurrentStateShape(value: unknown): value is MultiAthleteState {
  const state = value as MultiAthleteState
  return state?.schemaVersion === 3 && Array.isArray(state.athletes) && Array.isArray(state.programEnrollments) && Array.isArray(state.workoutLogs)
}

function validateReferences(state: MultiAthleteState) {
  const athleteIds = new Set(state.athletes.map((athlete) => athlete.id))
  const enrollmentIds = new Set(state.programEnrollments.map((enrollment) => enrollment.id))
  for (const key of scopedKeys) {
    for (const record of state[key] as Array<{ athleteId: string }>) {
      if (!athleteIds.has(record.athleteId)) throw new Error(`${key} contains an invalid athlete reference.`)
    }
  }
  for (const log of state.workoutLogs) {
    if (!enrollmentIds.has(log.programEnrollmentId)) throw new Error('Workout logs contain an invalid enrollment reference.')
  }
  for (const enrollment of state.programEnrollments) {
    if (!state.programTemplates.some((template) => template.id === enrollment.templateId)) throw new Error('Program enrollments contain an invalid template reference.')
  }
}

export function exportCompleteBackup(state: MultiAthleteState): CompleteBackup {
  return { kind: 'complete-backup', schemaVersion: 3, exportedAt: new Date().toISOString(), state: clone(state) }
}

export function exportAthletePackage(state: MultiAthleteState, athleteId: string): AthletePackage {
  const athlete = state.athletes.find((item) => item.id === athleteId)
  if (!athlete) throw new Error('Athlete not found.')
  const programEnrollments = state.programEnrollments.filter((item) => item.athleteId === athleteId)
  const templateIds = new Set(programEnrollments.map((item) => item.templateId))
  const scoped = Object.fromEntries(scopedKeys.map((key) => [key, state[key].filter((item) => item.athleteId === athleteId)]))
  return {
    kind: 'athlete-package',
    schemaVersion: 3,
    exportedAt: new Date().toISOString(),
    athlete: clone(athlete),
    programTemplates: clone(state.programTemplates.filter((template) => templateIds.has(template.id))),
    ...(clone(scoped) as Omit<AthletePackage, 'kind' | 'schemaVersion' | 'exportedAt' | 'athlete' | 'programTemplates'>),
  }
}

export function parseImport(text: string): CompleteBackup | AthletePackage {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('Import is not valid JSON.')
  }
  const candidate = parsed as CompleteBackup | AthletePackage
  if (candidate?.schemaVersion !== 3) throw new Error('Unsupported backup schema version.')
  if (candidate.kind === 'complete-backup' && hasCurrentStateShape(candidate.state)) {
    candidate.state.customExercises ??= []
    candidate.state.weeklyCoachReports ??= []
    validateReferences(candidate.state)
    return candidate
  }
  if (candidate.kind === 'athlete-package' && candidate.athlete && Array.isArray(candidate.programEnrollments) && Array.isArray(candidate.workoutLogs)) {
    candidate.customExercises ??= []
    candidate.weeklyCoachReports ??= []
    const temporary: MultiAthleteState = {
      schemaVersion: 3,
      activeAthleteId: candidate.athlete.id,
      athletes: [candidate.athlete],
      goals: candidate.goals,
      strengthGoals: candidate.strengthGoals,
      programTemplates: candidate.programTemplates,
      programEnrollments: candidate.programEnrollments,
      workoutLogs: candidate.workoutLogs,
      cardioSessions: candidate.cardioSessions,
      recoveryEntries: candidate.recoveryEntries,
      nutritionEntries: candidate.nutritionEntries,
      gluteActivationEntries: candidate.gluteActivationEntries,
      weeklyReviews: candidate.weeklyReviews,
      conditioningLogs: candidate.conditioningLogs,
      rehabLogs: candidate.rehabLogs,
      pullupLogs: candidate.pullupLogs,
      nutritionLogs: candidate.nutritionLogs,
      weeklyCheckIns: candidate.weeklyCheckIns,
      threeWeekReviews: candidate.threeWeekReviews,
      rabbitCoachRecommendations: candidate.rabbitCoachRecommendations,
      rabbitMeasurementLogs: candidate.rabbitMeasurementLogs ?? [],
      customExercises: candidate.customExercises ?? [],
      weeklyCoachReports: candidate.weeklyCoachReports ?? [],
    }
    validateReferences(temporary)
    return candidate
  }
  throw new Error('Import does not match a supported backup format.')
}

export function previewImport(payload: CompleteBackup | AthletePackage, current: MultiAthleteState): DataPreview {
  const athleteIds = payload.kind === 'complete-backup' ? payload.state.athletes.map((athlete) => athlete.id) : [payload.athlete.id]
  const names = payload.kind === 'complete-backup' ? payload.state.athletes.map((athlete) => athlete.displayName) : [payload.athlete.displayName]
  const recordCount = payload.kind === 'complete-backup'
    ? scopedKeys.reduce((total, key) => total + payload.state[key].length, payload.state.athletes.length)
    : scopedKeys.reduce((total, key) => total + payload[key].length, 1)
  return { kind: payload.kind, athleteNames: names, recordCount, collisionAthleteIds: athleteIds.filter((id) => current.athletes.some((athlete) => athlete.id === id)) }
}

function remapPackage(payload: AthletePackage, athleteId: string): AthletePackage {
  const originalId = payload.athlete.id
  const enrollmentIdMap = new Map(payload.programEnrollments.map((item) => [item.id, `${athleteId}-${item.id}`]))
  const templateIdMap = new Map(payload.programTemplates.map((item) => [item.id, `${athleteId}-${item.id}`]))
  return {
    ...clone(payload),
    athlete: { ...clone(payload.athlete), id: athleteId, displayName: `${payload.athlete.displayName} Copy` },
    programTemplates: payload.programTemplates.map((item) => ({ ...clone(item), id: templateIdMap.get(item.id)! })),
    programEnrollments: payload.programEnrollments.map((item) => ({ ...clone(item), id: enrollmentIdMap.get(item.id)!, athleteId, templateId: templateIdMap.get(item.templateId)! })),
    ...Object.fromEntries(scopedKeys.filter((key) => key !== 'programEnrollments').map((key) => [
      key,
      payload[key].map((item) => ({
        ...clone(item),
        athleteId,
        ...('programEnrollmentId' in item ? { programEnrollmentId: enrollmentIdMap.get(item.programEnrollmentId)! } : {}),
      })),
    ])),
  } as AthletePackage
}

export function importPayload(current: MultiAthleteState, payload: CompleteBackup | AthletePackage, collisionMode: CollisionMode = 'replace'): MultiAthleteState {
  if (payload.kind === 'complete-backup') return clone(payload.state)
  const collision = current.athletes.some((athlete) => athlete.id === payload.athlete.id)
  const incoming = collision && collisionMode === 'copy' ? remapPackage(payload, `${payload.athlete.id}-copy-${Date.now()}`) : clone(payload)
  let next = clone(current)
  if (collision && collisionMode === 'replace') next = deleteAthleteData(next, payload.athlete.id)
  next.athletes.push(incoming.athlete)
  next.programTemplates.push(...incoming.programTemplates.filter((template) => !next.programTemplates.some((item) => item.id === template.id)))
  for (const key of scopedKeys) (next[key] as unknown[]).push(...(incoming[key] as unknown[]))
  next.activeAthleteId = incoming.athlete.id
  validateReferences(next)
  return next
}

export function athleteRecordCount(state: MultiAthleteState, athleteId: string) {
  return scopedKeys.reduce((total, key) => total + state[key].filter((item) => item.athleteId === athleteId).length, 0)
}

export function deleteAthleteData(state: MultiAthleteState, athleteId: string): MultiAthleteState {
  if (!state.athletes.some((athlete) => athlete.id === athleteId)) return clone(state)
  if (state.athletes.length === 1) throw new Error('The final athlete cannot be deleted.')
  const next = clone(state)
  const templateIds = new Set(next.programEnrollments.filter((item) => item.athleteId === athleteId).map((item) => item.templateId))
  next.athletes = next.athletes.filter((athlete) => athlete.id !== athleteId)
  for (const key of scopedKeys) (next[key] as Array<{ athleteId: string }>) = next[key].filter((item) => item.athleteId !== athleteId) as never
  next.programTemplates = next.programTemplates.filter((template) => !templateIds.has(template.id) || next.programEnrollments.some((item) => item.templateId === template.id))
  if (next.activeAthleteId === athleteId) next.activeAthleteId = next.athletes[0].id
  return next
}
