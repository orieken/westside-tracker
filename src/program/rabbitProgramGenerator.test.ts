import { describe, expect, it } from 'vitest'

import { generateRabbitProgram } from './rabbitProgramGenerator'

describe('Rabbit program generator', () => {
  it('generates an editable recurring split', () => {
    const program = generateRabbitProgram('2026-06-10')

    expect(program.durationWeeks).toBe(1)
    expect(program.weeks[0].phase).toBe('Recurring split · double progression')
    expect(program.weeks[0].workouts.map((workout) => workout.title)).toEqual([
      'Glute Strength + Lengthened Position',
      'Upper Body Shape',
      'Quad + Glute',
      'Glute Pump + Hamstrings',
      'Conditioning + Core',
    ])
  })

  it('generates detailed blocks for every recurring split day', () => {
    const workouts = generateRabbitProgram('2026-06-10').weeks[0].workouts

    expect(workouts.every((workout) => workout.blocks?.length)).toBeTruthy()
    expect(workouts[0].exercises.map((exercise) => exercise.exerciseId)).toContain('cable-kickback')
    expect(workouts[2].exercises.map((exercise) => exercise.exerciseId)).toContain('hack-squat')
    expect(workouts[4].blocks?.map((block) => block.type)).toEqual(['conditioning', 'hypertrophy', 'recovery'])
  })

  it('includes the detailed daily prescriptions and progression guidance', () => {
    const workouts = generateRabbitProgram('2026-06-10').weeks[0].workouts
    const dayOne = workouts[0]
    const dayTwo = workouts[1]
    const dayFour = workouts[3]
    const optionalDay = workouts[4]
    const hipThrust = dayOne.exercises.find((item) => item.exerciseId === 'hip-thrust')
    const splitSquat = dayOne.exercises.find((item) => item.exerciseId === 'bulgarian-split-squat')
    const hackSquat = workouts[2].exercises.find((item) => item.exerciseId === 'hack-squat')

    expect(dayOne.blocks?.map((item) => item.title)).toEqual([
      'Banded Lateral Walk + Glute Bridge + Walking Lunge',
      'Barbell Hip Thrust',
      'Romanian Deadlift',
      'Bulgarian Split Squat + Cable Kickback + Hip Abduction',
      'Frog Pump + Optional Stairmill or Bike',
    ])
    expect(dayOne.focus).toBe('accessory')
    expect(hipThrust).toMatchObject({ intensity: 'RPE 7-8', rest: '2-3 min', progression: 'Add reps first, then load.' })
    expect(hipThrust?.notes).toContain('6-8')
    expect(splitSquat?.sets).toHaveLength(4)
    expect(hackSquat?.sets).toHaveLength(5)
    expect(dayOne.exercises.find((item) => item.exerciseId === 'frog-pump')?.sets[0].reps).toBe(50)
    expect(dayTwo.exercises.map((item) => item.exerciseId)).toContain('dead-bug')
    expect(dayFour.exercises.map((item) => item.exerciseId)).toContain('frog-pump')
    expect(optionalDay.exercises.find((item) => item.exerciseId === 'zone-2-bike')?.substitutions).toContain('Incline Walk 25-35 min')
  })
})
