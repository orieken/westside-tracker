import type { ExerciseSet, ProgramWeek, StrengthGoal, TrainingProgram, WorkoutBlock, WorkoutBlockType, WorkoutDay, WorkoutExercise } from '@/types/training'

const lowerMaxEffort = [
  'Deficit Deadlift - work to 3RM',
  'Front Squat - work to 3RM',
  'Block Pull - work to 3RM',
  'Front Squat - work to 3RM',
  'Competition Deadlift - heavy double',
  'Deficit Deadlift - heavy double',
  'Rack Pull - heavy double',
  'Front Squat - heavy double',
  'Competition Deadlift - heavy single',
  'Block Pull - heavy single',
  'Front Squat - heavy single',
  'Competition Deadlift - heavy single',
  'Competition Deadlift - single at 90%',
  'Competition Deadlift - single at 95%',
  'Competition Deadlift - single at 97-98%',
  'Test Deadlift - build toward a 475 lb attempt',
]

const dynamicLower = [
  ...Array.from({ length: 4 }, () => 'Speed Deadlift - 8x2 at 50%'),
  ...Array.from({ length: 4 }, () => 'Speed Deadlift - 10x2 at 55%'),
  ...Array.from({ length: 4 }, () => 'Speed Deadlift - 12x1 at 60%'),
  ...Array.from({ length: 3 }, () => 'Speed Deadlift - 6x1 at 50%'),
  'Recovery and test-week support work only',
]

const benchAccessories = [
  ...Array.from({ length: 4 }, () => 'Dumbbell Rows / Pushdowns / Face Pulls / Curls'),
  ...Array.from({ length: 4 }, () => 'Incline Bench / Lat Pulldowns / Skull Crushers / Hammer Curls'),
  ...Array.from({ length: 4 }, () => 'Chest Flyes / Pull-Ups / Dips / Preacher Curls'),
  ...Array.from({ length: 4 }, () => 'Maintain weak-point work with reduced test-week fatigue'),
]

const lowerExerciseIds = [
  'deficit-deadlift',
  'front-squat',
  'block-pull',
  'front-squat',
  'competition-deadlift',
  'deficit-deadlift',
  'rack-pull',
  'front-squat',
  'competition-deadlift',
  'block-pull',
  'front-squat',
  'competition-deadlift',
  'competition-deadlift',
  'competition-deadlift',
  'competition-deadlift',
  'competition-deadlift',
]

let prescriptionSequence = 0

function createSets(weekNumber: number, exerciseId: string, count: number, reps: number, percentage?: number): ExerciseSet[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `w${weekNumber}-${exerciseId}-set-${index + 1}`,
    reps,
    percentage,
    completed: false,
  }))
}

function phaseName(weekNumber: number) {
  if (weekNumber <= 4) return 'Foundation'
  if (weekNumber <= 8) return 'Build'
  if (weekNumber <= 12) return 'Intensification'
  if (weekNumber <= 15) return 'Peak'
  return 'Test'
}

function benchMaxEffort(weekNumber: number) {
  if (weekNumber > 12) return 'Bench variation - maintain strength without grinding'
  const target = weekNumber % 2 === 0 ? '1RM' : '3RM'
  const progression = weekNumber <= 4 ? 'establish baseline' : weekNumber <= 8 ? 'aim 5-10 lb heavier' : 'aim 10-15 lb over weeks 1-4'
  return `Bench variation - work to ${target}; ${progression}`
}

function speedDeadliftPrescription(weekNumber: number) {
  if (weekNumber <= 4) return { count: 8, reps: 2, percentage: 50 }
  if (weekNumber <= 8) return { count: 10, reps: 2, percentage: 55 }
  if (weekNumber <= 12) return { count: 12, reps: 1, percentage: 60 }
  return { count: 6, reps: 1, percentage: 50 }
}

function prescription(weekNumber: number, exerciseId: string, count: number, reps: number, percentage?: number, notes?: string, intensity?: string, rest?: string): WorkoutExercise {
  prescriptionSequence += 1
  return { exerciseId, sets: createSets(weekNumber, `${exerciseId}-${prescriptionSequence}`, count, reps, percentage), notes, intensity, rest }
}

function block(weekNumber: number, id: string, title: string, type: WorkoutBlockType, exercises: WorkoutExercise[], notes?: string): WorkoutBlock {
  return { id: `w${weekNumber}-${id}`, title, type, exercises, notes }
}

function workout(id: string, dayLabel: string, title: string, focus: WorkoutDay['focus'], durationMinutes: number, blocks: WorkoutBlock[]): WorkoutDay {
  return { id, dayLabel, title, focus, completed: false, durationMinutes, blocks, exercises: blocks.flatMap((item) => item.exercises) }
}

function zone2Minutes(weekNumber: number) {
  return weekNumber <= 4 ? 30 : weekNumber <= 8 ? 40 : 45
}

function maxEffortBenchId(weekNumber: number) {
  if (weekNumber === 16) return 'competition-bench'
  if (weekNumber >= 13) return 'competition-bench'
  return ['floor-press', 'close-grip-bench', 'incline-bench', 'competition-bench'][(weekNumber - 1) % 4]
}

function rehabBlock(weekNumber: number) {
  return block(weekNumber, 'daily-rehab', 'Daily Right-Side Rehab', 'rehab', [
    prescription(weekNumber, 'single-leg-calf-raise', 3, 5, undefined, 'Track right versus left. Stop before compensation.'),
    prescription(weekNumber, 'toe-walk', 2, 20, undefined, 'Use controlled steps.'),
    prescription(weekNumber, 'single-leg-balance', 2, 30, undefined, 'Reps represent seconds per side.'),
    prescription(weekNumber, 'single-leg-glute-bridge', 3, 20, undefined, 'Reps represent hold seconds per side.'),
    prescription(weekNumber, 'hip-90-90', 2, 8, undefined, 'Record hip internal-rotation notes.'),
    prescription(weekNumber, 'banded-lateral-walk', 2, 15),
  ], 'Track right-versus-left progress without forcing painful range.')
}

function createWorkouts(weekNumber: number): WorkoutDay[] {
  const speedDeadlift = speedDeadliftPrescription(weekNumber)
  const benchId = maxEffortBenchId(weekNumber)
  const maxBenchReps = weekNumber === 16 ? 1 : weekNumber >= 13 ? 1 : weekNumber % 2 === 0 ? 1 : 3
  const zoneMinutes = zone2Minutes(weekNumber)
  const saturdayConditioning = weekNumber >= 13
    ? prescription(weekNumber, 'ruck-walk', 1, weekNumber === 13 ? 20 : weekNumber === 14 ? 20 : weekNumber === 15 ? 25 : 30, undefined, `Pack: ${weekNumber === 13 ? 10 : weekNumber === 14 ? 15 : 20} lb.`)
    : prescription(weekNumber, 'sled-drag', 4, 1, undefined, 'Easy restoration pace.')

  return [
    workout(`w${weekNumber}-mon-me-bench`, 'MON', 'Max Effort Bench + Chest + Triceps + Zone 2', 'max-effort', 120, [
      block(weekNumber, 'mon-warmup', 'Shoulder Prep + Bench Warmup', 'warmup', [prescription(weekNumber, 'band-pull-apart', 2, 20), prescription(weekNumber, 'external-rotation', 2, 15)]),
      block(weekNumber, 'mon-main', weekNumber === 16 ? 'Bench Test' : 'Max Effort Bench', 'max_effort', [prescription(weekNumber, benchId, 3, maxBenchReps, undefined, weekNumber === 16 ? 'Attempt 405 only if bar speed and readiness allow.' : benchMaxEffort(weekNumber), 'Build to top set', '3-5 min')]),
      block(weekNumber, 'mon-chest', 'Chest Specialization', 'hypertrophy', [prescription(weekNumber, 'incline-bench', 4, 8), prescription(weekNumber, 'dips', 3, 10)]),
      block(weekNumber, 'mon-triceps', 'Triceps + Bench Stability', 'supplemental', [prescription(weekNumber, 'rope-pushdowns', 4, 12), prescription(weekNumber, 'face-pull', 3, 15)]),
      block(weekNumber, 'mon-zone2', 'Zone 2 Bike', 'conditioning', [prescription(weekNumber, 'zone-2-bike', 1, zoneMinutes, undefined, 'Reps represent minutes at 115-130 bpm.')]),
    ]),
    workout(`w${weekNumber}-tue-me-lower`, 'TUE', 'Max Effort Lower + Quads + Core', 'max-effort', 100, [
      block(weekNumber, 'tue-warmup', 'Hip Prep', 'warmup', [prescription(weekNumber, 'glute-bridge', 2, 15), prescription(weekNumber, 'hip-90-90', 2, 8)]),
      block(weekNumber, 'tue-main', 'Max Effort Lower', 'max_effort', [prescription(weekNumber, lowerExerciseIds[weekNumber - 1], 3, weekNumber <= 4 ? 3 : weekNumber <= 8 ? 2 : 1, undefined, lowerMaxEffort[weekNumber - 1], 'Build to top set', '3-5 min')]),
      block(weekNumber, 'tue-quads', 'Quad Hypertrophy', 'hypertrophy', [prescription(weekNumber, 'leg-press', 4, 10), prescription(weekNumber, 'walking-lunge', 3, 12)]),
      block(weekNumber, 'tue-posterior', 'Posterior Chain', 'supplemental', [prescription(weekNumber, 'romanian-deadlift', 3, 8)]),
      block(weekNumber, 'tue-core', 'Core + Bracing', 'hypertrophy', [prescription(weekNumber, 'ab-wheel', 3, 10), prescription(weekNumber, 'pallof-press', 3, 12)]),
    ]),
    workout(`w${weekNumber}-wed-de-bench`, 'WED', 'Dynamic Bench + Back Thickness + Pullups + Biceps', 'dynamic-effort', 95, [
      block(weekNumber, 'wed-speed', 'Dynamic Bench', 'dynamic_effort', [prescription(weekNumber, 'speed-bench', 8, 3, weekNumber <= 4 ? 50 : weekNumber <= 8 ? 55 : 60, 'Track bar speed feel every set.', '50-60%', '45-60 sec')]),
      block(weekNumber, 'wed-back', 'Back Thickness', 'hypertrophy', [prescription(weekNumber, 'chest-supported-row', 4, 10), prescription(weekNumber, 't-bar-row', 3, 10), prescription(weekNumber, 'cable-row', 3, 12)]),
      block(weekNumber, 'wed-pullups', 'Pullup Progression + Biceps', 'supplemental', [prescription(weekNumber, 'pull-ups', 4, 5, undefined, 'Accumulate strict reps; use assistance after strict work.'), prescription(weekNumber, 'dumbbell-row', 3, 12)]),
    ]),
    workout(`w${weekNumber}-thu-recovery-lower`, 'THU', 'Glute + Hamstring + Rehab', 'recovery', 75, [
      block(weekNumber, 'thu-hamstrings', 'Hamstring Focus', 'hypertrophy', [prescription(weekNumber, 'romanian-deadlift', 3, 10), prescription(weekNumber, 'seated-hamstring-curl', 4, 12)]),
      block(weekNumber, 'thu-glutes', 'Glute Strength', 'supplemental', [prescription(weekNumber, 'hip-thrust', 4, 10)]),
      rehabBlock(weekNumber),
    ]),
    workout(`w${weekNumber}-fri-bench-accessory`, 'FRI', 'Bench Assistance + Arms + Zone 2', 'accessory', 105, [
      block(weekNumber, 'fri-press', 'Supplemental Press + Chest', 'supplemental', [prescription(weekNumber, 'incline-bench', 4, 8), prescription(weekNumber, 'dips', 3, 10)]),
      block(weekNumber, 'fri-arms', 'Triceps + Biceps Specialization', 'hypertrophy', [prescription(weekNumber, 'skull-crushers', 4, 10), prescription(weekNumber, 'rope-pushdowns', 3, 12), prescription(weekNumber, 'lat-pulldown', 3, 10)]),
      block(weekNumber, 'fri-delts', 'Rear Delts', 'hypertrophy', [prescription(weekNumber, 'reverse-pec-deck', 4, 15)]),
      block(weekNumber, 'fri-zone2', 'Zone 2 Bike', 'conditioning', [prescription(weekNumber, 'zone-2-bike', 1, zoneMinutes, undefined, 'Reps represent minutes at 115-130 bpm.')]),
    ]),
    workout(`w${weekNumber}-sat-de-lower`, 'SAT', 'Dynamic Lower + Leg Bodybuilding + Conditioning', 'dynamic-effort', 100, [
      block(weekNumber, 'sat-speed', 'Dynamic Lower', 'dynamic_effort', [prescription(weekNumber, 'speed-deadlift', speedDeadlift.count, speedDeadlift.reps, speedDeadlift.percentage, dynamicLower[weekNumber - 1], `${speedDeadlift.percentage}%`, '45-60 sec')]),
      block(weekNumber, 'sat-legs', 'Leg Bodybuilding', 'hypertrophy', [prescription(weekNumber, 'leg-press', 4, 12), prescription(weekNumber, 'lying-hamstring-curl', 4, 12), prescription(weekNumber, 'hip-thrust', 4, 12), prescription(weekNumber, 'single-leg-calf-raise', 3, 12)]),
      block(weekNumber, 'sat-conditioning', weekNumber >= 13 ? 'Ruck Progression' : 'Conditioning', 'conditioning', [saturdayConditioning]),
    ]),
    workout(`w${weekNumber}-sun-recovery`, 'SUN', 'Recovery + Mobility', 'recovery', 40, [
      block(weekNumber, 'sun-mobility', 'Mobility + Recovery Check-In', 'recovery', [prescription(weekNumber, 'hip-90-90', 2, 8), prescription(weekNumber, 'easy-walk', 1, 20, undefined, 'Optional easy walk.'), prescription(weekNumber, 'zone-2-bike', 1, 20, undefined, 'Optional easy bike only if recovery supports it.')]),
      rehabBlock(weekNumber),
    ]),
  ]
}

export function generateProgram(startedAt: string): TrainingProgram {
  prescriptionSequence = 0
  const weeks: ProgramWeek[] = Array.from({ length: 16 }, (_, index) => {
    const weekNumber = index + 1
    return {
      weekNumber,
      phase: phaseName(weekNumber),
      maxEffortBench: benchMaxEffort(weekNumber),
      dynamicEffortBench: weekNumber === 16 ? 'Recovery and test-week support work only' : 'Speed Bench - 8x3 at 50-60%',
      benchAccessories: benchAccessories[index],
      maxEffortLower: lowerMaxEffort[index],
      dynamicEffortLower: dynamicLower[index],
      workouts: createWorkouts(weekNumber),
    }
  })

  return {
    id: `block-${startedAt}`,
    name: 'V2 Westside Powerbuilding Block',
    startedAt,
    durationWeeks: 16,
    weeks,
  }
}

export function updateProgramWeek(program: TrainingProgram, weekNumber: number, changes: Partial<ProgramWeek>): TrainingProgram {
  return {
    ...program,
    weeks: program.weeks.map((week) => (week.weekNumber === weekNumber ? { ...week, ...changes, workouts: week.workouts } : week)),
  }
}

export function updateTrainingMax(goals: StrengthGoal[], lift: StrengthGoal['lift'], trainingMax: number): StrengthGoal[] {
  return goals.map((goal) => (goal.lift === lift ? { ...goal, trainingMax } : goal))
}
