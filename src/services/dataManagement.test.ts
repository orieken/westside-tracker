import { describe, expect, it } from 'vitest'

import { createSeedTrainingState } from '@/data/seed'
import { deleteAthleteData, exportAthletePackage, exportCompleteBackup, importPayload, parseImport, previewImport } from '@/services/dataManagement'

describe('data management', () => {
  it('round-trips a complete backup', () => {
    const state = createSeedTrainingState()
    state.conditioningLogs.push({ id: 'ride', athleteId: 'oscar', weekNumber: 1, date: '2026-06-10', modality: 'bike', durationMinutes: 30 })
    const parsed = parseImport(JSON.stringify(exportCompleteBackup(state)))
    const restored = importPayload(createSeedTrainingState(), parsed)
    expect(restored).toEqual(state)
  })

  it('round-trips one athlete without replacing unrelated athletes', () => {
    const state = createSeedTrainingState()
    state.customExercises.push({ id: 'rabbit-custom', athleteId: 'rabbit', name: 'Rabbit Custom', category: 'accessory', muscleGroups: ['glutes'], description: '', cues: [] })
    const payload = exportAthletePackage(state, 'rabbit')
    const withoutRabbit = deleteAthleteData(state, 'rabbit')
    const restored = importPayload(withoutRabbit, parseImport(JSON.stringify(payload)))
    expect(restored.athletes.map((athlete) => athlete.id)).toEqual(['oscar', 'rabbit'])
    expect(restored.programEnrollments.some((item) => item.athleteId === 'rabbit')).toBe(true)
    expect(restored.customExercises[0].id).toBe('rabbit-custom')
  })

  it('handles athlete ID collisions by creating a scoped copy', () => {
    const state = createSeedTrainingState()
    const payload = exportAthletePackage(state, 'rabbit')
    const preview = previewImport(payload, state)
    const restored = importPayload(state, payload, 'copy')
    expect(preview.collisionAthleteIds).toEqual(['rabbit'])
    expect(restored.athletes).toHaveLength(3)
    expect(restored.athletes.some((athlete) => athlete.id.startsWith('rabbit-copy-'))).toBe(true)
  })

  it('rejects invalid cross-athlete references without mutating current state', () => {
    const state = createSeedTrainingState()
    const before = structuredClone(state)
    const payload = exportAthletePackage(state, 'rabbit')
    payload.workoutLogs.push({
      id: 'bad',
      athleteId: 'oscar',
      programEnrollmentId: payload.programEnrollments[0].id,
      resolvedWeek: 1,
      workoutDayId: 'bad',
      date: '2026-06-10',
      titleSnapshot: 'Bad',
      dayLabelSnapshot: 'Bad',
      focusSnapshot: 'accessory',
      exercises: [],
      pain: { back: 0, hip: 0, elbowShoulder: 0 },
      completed: false,
      createdAt: '',
      updatedAt: '',
    })
    expect(() => parseImport(JSON.stringify(payload))).toThrow('invalid athlete reference')
    expect(state).toEqual(before)
  })
})
