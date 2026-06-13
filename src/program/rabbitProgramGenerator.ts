import type { ExerciseSet, ProgramWeek, TrainingProgram, WorkoutBlock, WorkoutBlockType, WorkoutDay, WorkoutExercise } from '@/types/training'

let sequence = 0
const doubleProgression = 'Hit the top of the rep range across all sets with good form, then increase load next time.'

function sets(id: string, count: number, reps: number): ExerciseSet[] {
  return Array.from({ length: count }, (_, index) => ({ id: `${id}-set-${index + 1}`, reps, completed: false }))
}

function exercise(exerciseId: string, count: number, reps: number, options: Partial<Omit<WorkoutExercise, 'exerciseId' | 'sets'>> = {}): WorkoutExercise {
  sequence += 1
  return { exerciseId, sets: sets(`rabbit-${exerciseId}-${sequence}`, count, reps), ...options }
}

function block(id: string, title: string, type: WorkoutBlockType, exercises: WorkoutExercise[], notes?: string): WorkoutBlock {
  return { id, title, type, exercises, notes }
}

function workout(id: string, dayLabel: string, title: string, focus: WorkoutDay['focus'], durationMinutes: number, blocks: WorkoutBlock[]): WorkoutDay {
  return { id, dayLabel, title, focus, completed: false, durationMinutes, blocks, exercises: blocks.flatMap((item) => item.exercises) }
}

function rabbitWorkouts(): WorkoutDay[] {
  return [
    workout('rabbit-glute-strength', 'DAY 1', 'Glute Strength + Lengthened Position', 'accessory', 90, [
      block('rabbit-d1-warmup', 'Banded Lateral Walk + Glute Bridge + Walking Lunge', 'warmup', [
        exercise('banded-lateral-walk', 2, 20),
        exercise('glute-bridge', 2, 20),
        exercise('walking-lunge', 2, 10, { notes: 'Bodyweight; reps per side.' }),
      ]),
      block('rabbit-d1-main', 'Barbell Hip Thrust', 'supplemental', [
        exercise('hip-thrust', 5, 8, { notes: 'Rep range: 6-8. Use an explosive concentric and a 2-second squeeze at lockout.', intensity: 'RPE 7-8', rest: '2-3 min', progression: 'Add reps first, then load.', substitutions: ['Smith Machine Hip Thrust'] }),
      ]),
      block('rabbit-d1-secondary', 'Romanian Deadlift', 'supplemental', [
        exercise('romanian-deadlift', 4, 10, { notes: 'Rep range: 8-10. Emphasize the glute and hamstring stretch.', intensity: 'RPE 7', rest: '2 min', progression: doubleProgression }),
      ]),
      block('rabbit-d1-unilateral', 'Bulgarian Split Squat + Cable Kickback + Hip Abduction', 'hypertrophy', [
        exercise('bulgarian-split-squat', 4, 10, { notes: 'Reps per side. Use a slight forward torso lean and drive through the heel.', progression: doubleProgression }),
        exercise('cable-kickback', 3, 15, { notes: 'Reps per side.', progression: doubleProgression }),
        exercise('hip-abduction', 4, 20, { progression: doubleProgression }),
      ]),
      block('rabbit-d1-finisher', 'Frog Pump + Optional Stairmill or Bike', 'hypertrophy', [
        exercise('frog-pump', 2, 50),
        exercise('zone-2-bike', 1, 15, { notes: 'Optional easy Stairmill or bike for 10-15 minutes.', substitutions: ['Stairmill'] }),
      ], 'Optional conditioning should support recovery, not compete with the core session.'),
    ]),
    workout('rabbit-upper-shape', 'DAY 2', 'Upper Body Shape', 'accessory', 80, [
      block('rabbit-d2-warmup', 'Band Pull Apart + Face Pull + Scapular Pulldown', 'warmup', [
        exercise('band-pull-apart', 2, 20),
        exercise('face-pull', 2, 15),
        exercise('scapular-pulldown', 2, 12),
      ]),
      block('rabbit-d2-back', 'Lat Pulldown + Cable Row + Dumbbell Row', 'hypertrophy', [
        exercise('lat-pulldown', 4, 12, { notes: 'Rep range: 10-12.', progression: doubleProgression }),
        exercise('cable-row', 4, 12, { notes: 'Rep range: 10-12.', progression: doubleProgression }),
        exercise('dumbbell-row', 3, 12, { notes: 'Reps per side.', progression: doubleProgression }),
      ]),
      block('rabbit-d2-shoulders', 'Dumbbell Shoulder Press + Lateral Raise + Rear Delt Fly', 'hypertrophy', [
        exercise('dumbbell-shoulder-press', 3, 10, { notes: 'Rep range: 8-10.', progression: doubleProgression }),
        exercise('lateral-raise', 4, 15),
        exercise('reverse-pec-deck', 3, 15, { substitutions: ['Rear Delt Fly'] }),
      ]),
      block('rabbit-d2-arms', 'Cable Curl + Rope Pushdown', 'hypertrophy', [
        exercise('cable-curl', 3, 15, { notes: 'Rep range: 12-15.' }),
        exercise('rope-pushdowns', 3, 15, { notes: 'Rep range: 12-15.' }),
      ]),
      block('rabbit-d2-core', 'Dead Bug + Cable Crunch', 'hypertrophy', [
        exercise('dead-bug', 3, 10, { notes: 'Reps per side.' }),
        exercise('cable-crunch', 3, 15, { notes: 'Rep range: 12-15.' }),
      ]),
    ]),
    workout('rabbit-quad-glute', 'DAY 3', 'Quad + Glute', 'accessory', 90, [
      block('rabbit-d3-warmup', 'Bike + Banded Squat + Glute Bridge + Walking Lunge', 'warmup', [
        exercise('zone-2-bike', 1, 8, { notes: 'Easy bike for 5-8 minutes.' }),
        exercise('banded-squat', 2, 15),
        exercise('glute-bridge', 2, 20),
        exercise('walking-lunge', 2, 10, { notes: 'Reps per side.' }),
      ]),
      block('rabbit-d3-main', 'Hack Squat', 'supplemental', [
        exercise('hack-squat', 5, 10, { notes: 'Rep range: 8-10. Use full range of motion and a controlled eccentric.', intensity: 'RPE 7-8', rest: '2-3 min', progression: doubleProgression, substitutions: ['Leg Press'] }),
      ]),
      block('rabbit-d3-secondary', 'Leg Press', 'supplemental', [
        exercise('leg-press', 4, 15, { notes: 'Rep range: 10-15. Use controlled reps and full range.', progression: doubleProgression }),
      ]),
      block('rabbit-d3-finish', 'Walking Lunge + Leg Extension + Glute Bridge + Hip Abduction', 'hypertrophy', [
        exercise('walking-lunge', 3, 20, { notes: 'Total steps.' }),
        exercise('leg-extension', 4, 15),
        exercise('glute-bridge', 3, 15),
        exercise('hip-abduction', 3, 25),
      ]),
      block('rabbit-d3-conditioning', 'Optional Easy Bike', 'conditioning', [
        exercise('zone-2-bike', 1, 10, { notes: 'Optional easy bike.' }),
      ]),
    ]),
    workout('rabbit-glute-pump', 'DAY 4', 'Glute Pump + Hamstrings', 'accessory', 85, [
      block('rabbit-d4-warmup', 'Banded Lateral Walk + Hip Thrust + Hamstring Curl Warmup', 'warmup', [
        exercise('banded-lateral-walk', 2, 20),
        exercise('hip-thrust', 2, 15, { notes: 'Warmup load.' }),
        exercise('seated-hamstring-curl', 2, 15, { notes: 'Warmup load.' }),
      ]),
      block('rabbit-d4-volume', 'Hip Thrust + Hamstring Curl + Back Extension + Cable Pull Through', 'hypertrophy', [
        exercise('hip-thrust', 4, 12, { notes: 'Rep range: 10-12.', progression: doubleProgression, substitutions: ['Smith Machine Hip Thrust'] }),
        exercise('seated-hamstring-curl', 4, 12, { notes: 'Rep range: 10-12.', progression: doubleProgression }),
        exercise('back-extension', 4, 15, { notes: 'Rep range: 12-15. Focus on glutes, not low back.' }),
        exercise('cable-pull-through', 3, 15, { notes: 'Rep range: 12-15.' }),
      ]),
      block('rabbit-d4-pump', 'Cable Kickback + Hip Abduction + Frog Pump', 'hypertrophy', [
        exercise('cable-kickback', 3, 20, { notes: 'Reps per side.' }),
        exercise('hip-abduction', 4, 25),
        exercise('frog-pump', 2, 50),
      ]),
      block('rabbit-d4-mobility', 'Couch Stretch + 90/90 Hip Switch', 'recovery', [
        exercise('couch-stretch', 2, 45, { notes: 'Seconds per side.' }),
        exercise('hip-90-90', 2, 8, { notes: 'Reps per side.' }),
      ]),
    ]),
    workout('rabbit-optional-conditioning', 'OPTIONAL', 'Conditioning + Core', 'conditioning', 55, [
      block('rabbit-d5-conditioning', 'Choose Bike, Incline Walk, or Stairmill', 'conditioning', [
        exercise('zone-2-bike', 1, 35, { notes: 'Choose one: bike 25-35 min Zone 2.', substitutions: ['Incline Walk 25-35 min', 'Stairmill 15-20 min easy/moderate'] }),
      ], 'This day is optional. Choose one conditioning modality.'),
      block('rabbit-d5-core', 'Plank + Side Plank + Dead Bug + Pallof Press', 'hypertrophy', [
        exercise('plank', 3, 45, { notes: 'Seconds.' }),
        exercise('side-plank', 3, 30, { notes: 'Seconds per side.' }),
        exercise('dead-bug', 3, 10, { notes: 'Reps per side.' }),
        exercise('pallof-press', 3, 12, { notes: 'Reps per side.' }),
      ]),
      block('rabbit-d5-activation', 'Glute Bridge + Banded Lateral Walk + Clamshell', 'recovery', [
        exercise('glute-bridge', 2, 20),
        exercise('banded-lateral-walk', 2, 20),
        exercise('clamshell', 2, 15, { notes: 'Reps per side.' }),
      ]),
    ]),
  ]
}

export function generateRabbitProgram(startedAt: string): TrainingProgram {
  sequence = 0
  const week: ProgramWeek = {
    weekNumber: 1,
    phase: 'Recurring split · double progression',
    maxEffortBench: 'Upper Body Shape with controlled double progression',
    dynamicEffortBench: 'Back, shoulders, arms, and core',
    benchAccessories: 'Back, shoulders, arms, and core shape work',
    maxEffortLower: 'Glute Strength + Lengthened Position',
    dynamicEffortLower: 'Quad + Glute / Glute Pump + Hamstrings',
    workouts: rabbitWorkouts(),
  }
  return { id: `rabbit-split-${startedAt}`, name: 'Lean Glute & Leg Bodybuilding Split', startedAt, durationWeeks: 1, weeks: [week] }
}
