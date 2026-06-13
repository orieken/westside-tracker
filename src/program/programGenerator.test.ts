import { describe, expect, it } from 'vitest'

import { generateProgram, updateProgramWeek, updateTrainingMax } from './programGenerator'

describe('program generator', () => {
  it('generates a complete 16-week block with seven workouts per week', () => {
    const program = generateProgram('2026-06-10')

    expect(program.durationWeeks).toBe(16)
    expect(program.weeks).toHaveLength(16)
    expect(program.weeks.every((week) => week.workouts.length === 7)).toBe(true)
  })

  it('generates the requested lower-body rotation and dynamic waves', () => {
    const weeks = generateProgram('2026-06-10').weeks

    expect(weeks[0].maxEffortLower).toContain('Deficit Deadlift')
    expect(weeks[4].maxEffortLower).toContain('heavy double')
    expect(weeks[8].maxEffortLower).toContain('heavy single')
    expect(weeks[15].maxEffortLower).toContain('475 lb')
    expect(weeks[0].dynamicEffortLower).toContain('8x2 at 50%')
    expect(weeks[4].dynamicEffortLower).toContain('10x2 at 55%')
    expect(weeks[8].dynamicEffortLower).toContain('12x1 at 60%')
    expect(weeks[12].dynamicEffortLower).toContain('6x1 at 50%')
  })

  it('generates the requested weekly schedule', () => {
    const workouts = generateProgram('2026-06-10').weeks[0].workouts

    expect(workouts.map((workout) => workout.title)).toEqual([
      'Max Effort Bench + Chest + Triceps + Zone 2',
      'Max Effort Lower + Quads + Core',
      'Dynamic Bench + Back Thickness + Pullups + Biceps',
      'Glute + Hamstring + Rehab',
      'Bench Assistance + Arms + Zone 2',
      'Dynamic Lower + Leg Bodybuilding + Conditioning',
      'Recovery + Mobility',
    ])
  })

  it('generates structured daily blocks and full logger prescriptions', () => {
    const week = generateProgram('2026-06-10').weeks[0]
    const monday = week.workouts[0]
    const thursday = week.workouts[3]

    expect(monday.blocks?.map((block) => block.type)).toEqual(['warmup', 'max_effort', 'hypertrophy', 'supplemental', 'conditioning'])
    expect(monday.exercises.length).toBeGreaterThan(7)
    expect(thursday.blocks?.some((block) => block.type === 'rehab')).toBe(true)
    expect(thursday.exercises.some((exercise) => exercise.exerciseId === 'single-leg-calf-raise')).toBe(true)
  })

  it('generates exact late-block ruck progression and test days', () => {
    const weeks = generateProgram('2026-06-10').weeks
    const week13Ruck = weeks[12].workouts[5].exercises.find((exercise) => exercise.exerciseId === 'ruck-walk')
    const week16Ruck = weeks[15].workouts[5].exercises.find((exercise) => exercise.exerciseId === 'ruck-walk')

    expect(week13Ruck?.sets[0].reps).toBe(20)
    expect(week13Ruck?.notes).toContain('10 lb')
    expect(week16Ruck?.sets[0].reps).toBe(30)
    expect(week16Ruck?.notes).toContain('20 lb')
    expect(weeks[15].workouts[0].blocks?.find((block) => block.type === 'max_effort')?.title).toBe('Bench Test')
  })

  it('generates each bench wave and accessory block', () => {
    const weeks = generateProgram('2026-06-10').weeks

    expect(weeks[0].maxEffortBench).toContain('3RM')
    expect(weeks[1].maxEffortBench).toContain('1RM')
    expect(weeks[4].maxEffortBench).toContain('5-10 lb heavier')
    expect(weeks[8].maxEffortBench).toContain('10-15 lb')
    expect(weeks[0].benchAccessories).toContain('Dumbbell Rows')
    expect(weeks[4].benchAccessories).toContain('Incline Bench')
    expect(weeks[8].benchAccessories).toContain('Pull-Ups')
  })

  it('generates unique set ids within a week', () => {
    const setIds = generateProgram('2026-06-10').weeks[0].workouts.flatMap((workout) => workout.exercises.flatMap((exercise) => exercise.sets.map((set) => set.id)))

    expect(new Set(setIds).size).toBe(setIds.length)
  })

  it('preserves workout history when template text changes', () => {
    const program = generateProgram('2026-06-10')
    program.weeks[0].workouts[0].completed = true

    const updated = updateProgramWeek(program, 1, { maxEffortBench: 'Custom bench variation' })

    expect(updated.weeks[0].maxEffortBench).toBe('Custom bench variation')
    expect(updated.weeks[0].workouts[0].completed).toBe(true)
  })

  it('updates one training max without changing the other', () => {
    const goals = [
      { athleteId: 'oscar', lift: 'bench' as const, trainingMax: 315, target: 405, unit: 'lb' as const },
      { athleteId: 'oscar', lift: 'deadlift' as const, trainingMax: 405, target: 475, unit: 'lb' as const },
    ]

    expect(updateTrainingMax(goals, 'bench', 325)).toEqual([
      { athleteId: 'oscar', lift: 'bench', trainingMax: 325, target: 405, unit: 'lb' },
      { athleteId: 'oscar', lift: 'deadlift', trainingMax: 405, target: 475, unit: 'lb' },
    ])
  })
})
