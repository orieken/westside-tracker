import { describe, expect, it } from 'vitest'

import { exercises } from './exercises'

describe('exercise library seed data', () => {
  it('contains the requested bench and deadlift support movements', () => {
    const names = exercises.map((exercise) => exercise.name)

    expect(names).toContain('Close Grip Bench')
    expect(names).toContain('Face Pull')
    expect(names).toContain('Hip Thrust')
    expect(names).toContain('Romanian Deadlift')
    expect(names).toContain('Safety Bar Squat')
  })

  it('uses unique exercise ids', () => {
    const ids = exercises.map((exercise) => exercise.id)

    expect(new Set(ids).size).toBe(ids.length)
  })
})
