import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'

import { createSeedTrainingState } from '@/data/seed'
import { exercises } from '@/data/exercises'
import { generateProgram, updateProgramWeek, updateTrainingMax } from '@/program/programGenerator'
import { generateRabbitProgram } from '@/program/rabbitProgramGenerator'
import { deleteAthleteData } from '@/services/dataManagement'
import { trainingPersistenceService } from '@/services/trainingPersistence'
import { calculateLogCompletion, createWorkoutLog } from '@/services/workoutLog'
import type {
  ConditioningLog,
  Exercise,
  AthleteProfile,
  MultiAthleteState,
  NutritionLog,
  PainScores,
  ProgramWeek,
  PullupProgressLog,
  RehabLog,
  RabbitCoachRecommendation,
  RabbitMeasurementLog,
  StrengthGoal,
  ThreeWeekReview,
  WeeklyCheckIn,
  WeeklyCoachReport,
  WorkoutDay,
  WorkoutLog,
  WorkoutSetLog,
} from '@/types/training'

export const useTrainingStore = defineStore('training', () => {
  const state = ref(trainingPersistenceService.load())

  const activeAthlete = computed(() => state.value.athletes.find((athlete) => athlete.id === state.value.activeAthleteId) ?? state.value.athletes[0])
  const activeEnrollment = computed(() => state.value.programEnrollments.find((enrollment) => enrollment.athleteId === activeAthlete.value.id && enrollment.status === 'active') ?? state.value.programEnrollments[0])
  const isBodybuildingAthlete = computed(() => activeEnrollment.value.templateId === 'rabbit-glute-leg-bodybuilding' || activeEnrollment.value.program.durationWeeks === 1)
  const activeWeek = computed(() => {
    const weeks = activeEnrollment.value.program.weeks
    const resolvedWeek = activeEnrollment.value.program.durationWeeks === 1 ? 1 : activeEnrollment.value.activeWeek
    return weeks.find((week) => week.weekNumber === resolvedWeek) ?? weeks[0]
  })
  const workouts = computed(() => activeWeek.value.workouts)
  const athleteGoals = computed(() => state.value.goals.filter((goal) => goal.athleteId === activeAthlete.value.id))
  const strengthGoals = computed(() => state.value.strengthGoals.filter((goal) => goal.athleteId === activeAthlete.value.id))
  const completedWorkouts = computed(() => workouts.value.filter((workout) => workout.completed).length)
  const totalMinutes = computed(() =>
    workouts.value.filter((workout) => workout.completed).reduce((total, workout) => total + (workout.actualDurationMinutes ?? workout.durationMinutes), 0),
  )
  const nextWorkout = computed(() => workouts.value.find((workout) => !workout.completed))
  const athleteWorkoutLogs = computed(() => state.value.workoutLogs.filter((log) => log.athleteId === activeAthlete.value.id))
  const athleteConditioningLogs = computed(() => state.value.conditioningLogs.filter((log) => log.athleteId === activeAthlete.value.id))
  const athleteRehabLogs = computed(() => state.value.rehabLogs.filter((log) => log.athleteId === activeAthlete.value.id))
  const athletePullupLogs = computed(() => state.value.pullupLogs.filter((log) => log.athleteId === activeAthlete.value.id))
  const athleteNutritionLogs = computed(() => state.value.nutritionLogs.filter((log) => log.athleteId === activeAthlete.value.id))
  const athleteWeeklyCheckIns = computed(() => state.value.weeklyCheckIns.filter((log) => log.athleteId === activeAthlete.value.id))
  const athleteThreeWeekReviews = computed(() => state.value.threeWeekReviews.filter((log) => log.athleteId === activeAthlete.value.id))
  const athleteRabbitCoachRecommendations = computed(() => state.value.rabbitCoachRecommendations.filter((log) => log.athleteId === activeAthlete.value.id))
  const athleteRabbitMeasurementLogs = computed(() => state.value.rabbitMeasurementLogs.filter((log) => log.athleteId === activeAthlete.value.id))
  const athleteWeeklyCoachReports = computed(() => state.value.weeklyCoachReports.filter((report) => report.athleteId === activeAthlete.value.id))
  const athleteExerciseLibrary = computed<Exercise[]>(() => [...exercises, ...state.value.customExercises.filter((exercise) => exercise.athleteId === activeAthlete.value.id)])

  function switchAthlete(athleteId: string) {
    if (state.value.athletes.some((athlete) => athlete.id === athleteId)) state.value.activeAthleteId = athleteId
  }

  function toggleWorkout(workoutId: string) {
    const workout = workouts.value.find((item) => item.id === workoutId)
    if (workout) workout.completed = !workout.completed
  }

  function getWorkoutLog(workoutId: string) {
    return state.value.workoutLogs.find(
      (log) =>
        log.athleteId === activeAthlete.value.id &&
        log.programEnrollmentId === activeEnrollment.value.id &&
        log.resolvedWeek === activeEnrollment.value.activeWeek &&
        log.workoutDayId === workoutId,
    )
  }

  function syncWorkoutCompletion(log: WorkoutLog) {
    const workout = activeEnrollment.value.program.weeks
      .find((week) => week.weekNumber === (activeEnrollment.value.program.durationWeeks === 1 ? 1 : log.resolvedWeek))
      ?.workouts.find((item) => item.id === log.workoutDayId)
    if (workout) workout.completed = log.completed
  }

  function openWorkoutLog(workoutId: string): WorkoutLog | undefined {
    const existing = getWorkoutLog(workoutId)
    if (existing) return existing
    const workout = workouts.value.find((item) => item.id === workoutId)
    if (!workout) return undefined
    const created = createWorkoutLog(activeAthlete.value.id, activeEnrollment.value, activeEnrollment.value.activeWeek, workout, undefined, athleteExerciseLibrary.value)
    state.value.workoutLogs.push(created)
    return created
  }

  function refreshWorkoutLogPrescription(workoutId: string): WorkoutLog | undefined {
    const existing = getWorkoutLog(workoutId)
    const workout = workouts.value.find((item) => item.id === workoutId)
    if (!existing || existing.completed || !workout) return existing
    const refreshed = createWorkoutLog(activeAthlete.value.id, activeEnrollment.value, activeEnrollment.value.activeWeek, workout, existing.date, athleteExerciseLibrary.value)
    Object.assign(refreshed, { id: existing.id, pain: existing.pain, durationMinutes: existing.durationMinutes, notes: existing.notes, createdAt: existing.createdAt })
    const index = state.value.workoutLogs.findIndex((item) => item.id === existing.id)
    state.value.workoutLogs[index] = refreshed
    return refreshed
  }

  function updateWorkoutSet(logId: string, exerciseLogId: string, setId: string, changes: Partial<Pick<WorkoutSetLog, 'actualReps' | 'weight' | 'rpe' | 'barSpeedFeel' | 'completed' | 'notes'>>) {
    const log = state.value.workoutLogs.find((item) => item.id === logId && item.athleteId === activeAthlete.value.id)
    const set = log?.exercises.find((exercise) => exercise.id === exerciseLogId)?.sets.find((item) => item.id === setId)
    if (!log || !set) return
    Object.assign(set, changes)
    log.completed = calculateLogCompletion(log)
    syncWorkoutCompletion(log)
    log.updatedAt = new Date().toISOString()
  }

  function updateWorkoutExerciseNotes(logId: string, exerciseLogId: string, notes: string) {
    const log = state.value.workoutLogs.find((item) => item.id === logId && item.athleteId === activeAthlete.value.id)
    const exercise = log?.exercises.find((item) => item.id === exerciseLogId)
    if (!log || !exercise) return
    exercise.notes = notes
    log.updatedAt = new Date().toISOString()
  }

  function updateWorkoutLog(logId: string, changes: Partial<Pick<WorkoutLog, 'durationMinutes' | 'notes' | 'completed'>>) {
    const log = state.value.workoutLogs.find((item) => item.id === logId && item.athleteId === activeAthlete.value.id)
    if (!log) return
    Object.assign(log, changes)
    syncWorkoutCompletion(log)
    log.updatedAt = new Date().toISOString()
  }

  function updateWorkoutPain(logId: string, pain: PainScores) {
    const log = state.value.workoutLogs.find((item) => item.id === logId && item.athleteId === activeAthlete.value.id)
    if (!log) return
    log.pain = pain
    log.updatedAt = new Date().toISOString()
  }

  function setActiveWeek(weekNumber: number) {
    if (weekNumber >= 1 && weekNumber <= activeEnrollment.value.program.durationWeeks) activeEnrollment.value.activeWeek = weekNumber
  }

  function setTrainingMax(lift: StrengthGoal['lift'], trainingMax: number) {
    if (trainingMax <= 0) return
    const scoped = updateTrainingMax(strengthGoals.value, lift, trainingMax)
    state.value.strengthGoals = state.value.strengthGoals.map((goal) => scoped.find((updated) => updated.athleteId === goal.athleteId && updated.lift === goal.lift) ?? goal)
  }

  function editProgramWeek(weekNumber: number, changes: Partial<ProgramWeek>) {
    activeEnrollment.value.program = updateProgramWeek(activeEnrollment.value.program, weekNumber, changes)
  }

  function editWorkoutTemplate(weekNumber: number, workoutId: string, changes: Partial<Pick<WorkoutDay, 'title' | 'durationMinutes'>>) {
    const week = activeEnrollment.value.program.weeks.find((item) => item.weekNumber === weekNumber)
    const workout = week?.workouts.find((item) => item.id === workoutId)
    if (workout) Object.assign(workout, changes)
  }

  function replaceWorkoutExercise(weekNumber: number, workoutId: string, exerciseIndex: number, exerciseId: string) {
    if (!athleteExerciseLibrary.value.some((exercise) => exercise.id === exerciseId)) return
    const workout = activeEnrollment.value.program.weeks.find((item) => item.weekNumber === weekNumber)?.workouts.find((item) => item.id === workoutId)
    const target = workout?.exercises[exerciseIndex]
    if (!workout || !target) return
    const prescriptionSetId = target.sets[0]?.id
    target.exerciseId = exerciseId
    const blockTarget = workout.blocks?.flatMap((block) => block.exercises).find((exercise) => exercise.sets[0]?.id === prescriptionSetId)
    if (blockTarget) blockTarget.exerciseId = exerciseId
  }

  function addCustomExercise(exercise: Omit<Exercise, 'id'>) {
    const id = `${activeAthlete.value.id}-${exercise.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${crypto.randomUUID().slice(0, 8)}`
    state.value.customExercises.push({ ...exercise, id, athleteId: activeAthlete.value.id })
  }

  function updateCustomExercise(exerciseId: string, changes: Omit<Exercise, 'id'>) {
    const exercise = state.value.customExercises.find((item) => item.id === exerciseId && item.athleteId === activeAthlete.value.id)
    if (exercise) Object.assign(exercise, changes)
  }

  function deleteCustomExercise(exerciseId: string) {
    const used = activeEnrollment.value.program.weeks.some((week) => week.workouts.some((workout) => workout.exercises.some((exercise) => exercise.exerciseId === exerciseId)))
    if (used) return false
    state.value.customExercises = state.value.customExercises.filter((exercise) => exercise.id !== exerciseId || exercise.athleteId !== activeAthlete.value.id)
    return true
  }

  function startNewBlock(startedAt: string) {
    activeEnrollment.value.program = isBodybuildingAthlete.value ? generateRabbitProgram(startedAt) : generateProgram(startedAt)
    activeEnrollment.value.startedAt = startedAt
    activeEnrollment.value.activeWeek = 1
  }

  function resetActiveEnrollment() {
    const startedAt = activeEnrollment.value.startedAt
    activeEnrollment.value.program = isBodybuildingAthlete.value ? generateRabbitProgram(startedAt) : generateProgram(startedAt)
    activeEnrollment.value.activeWeek = 1
  }

  function reset() {
    state.value = createSeedTrainingState()
  }

  function addConditioningLog(log: Omit<ConditioningLog, 'id' | 'athleteId'>) {
    state.value.conditioningLogs.push({ ...log, id: crypto.randomUUID(), athleteId: activeAthlete.value.id })
  }

  function addRehabLog(log: Omit<RehabLog, 'id' | 'athleteId'>) {
    state.value.rehabLogs.push({ ...log, id: crypto.randomUUID(), athleteId: activeAthlete.value.id })
  }

  function addPullupLog(log: Omit<PullupProgressLog, 'id' | 'athleteId'>) {
    state.value.pullupLogs.push({ ...log, id: crypto.randomUUID(), athleteId: activeAthlete.value.id })
  }

  function addNutritionLog(log: Omit<NutritionLog, 'id' | 'athleteId'>) {
    state.value.nutritionLogs.push({ ...log, id: crypto.randomUUID(), athleteId: activeAthlete.value.id })
  }

  function addWeeklyCheckIn(log: Omit<WeeklyCheckIn, 'id' | 'athleteId'>) {
    state.value.weeklyCheckIns.push({ ...log, id: crypto.randomUUID(), athleteId: activeAthlete.value.id })
  }

  function addThreeWeekReview(review: ThreeWeekReview) {
    if (review.athleteId === activeAthlete.value.id) state.value.threeWeekReviews.push(review)
  }

  function setBodyweightTracking(enabled: boolean) {
    activeAthlete.value.preferences.bodyweightTrackingEnabled = enabled
  }

  function addRabbitCoachRecommendation(recommendation: RabbitCoachRecommendation) {
    if (isBodybuildingAthlete.value) state.value.rabbitCoachRecommendations.push({ ...recommendation, athleteId: activeAthlete.value.id })
  }

  function addRabbitMeasurementLog(log: Omit<RabbitMeasurementLog, 'id' | 'athleteId'>) {
    if (isBodybuildingAthlete.value) state.value.rabbitMeasurementLogs.push({ ...log, id: crypto.randomUUID(), athleteId: activeAthlete.value.id })
  }

  function addWeeklyCoachReport(report: WeeklyCoachReport) {
    if (report.athleteId === activeAthlete.value.id) state.value.weeklyCoachReports.push(report)
  }

  function createAthlete(input: { displayName: string; age: number; height?: string; sex?: AthleteProfile['sex']; starter: 'powerbuilding' | 'bodybuilding'; startedAt: string }) {
    const baseSlug = input.displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'athlete'
    let athleteId = baseSlug
    let suffix = 2
    while (state.value.athletes.some((athlete) => athlete.id === athleteId)) athleteId = `${baseSlug}-${suffix++}`
    const bodybuilding = input.starter === 'bodybuilding'
    const program = bodybuilding ? generateRabbitProgram(input.startedAt) : generateProgram(input.startedAt)
    program.id = `${athleteId}-${program.id}`
    const capabilities = bodybuilding
      ? { strengthTracking: false, bodyCompositionTracking: true, nutritionTracking: false, conditioningTracking: true, pullupTracking: false, rehabTracking: false, threeWeekReviews: false }
      : { strengthTracking: true, bodyCompositionTracking: true, nutritionTracking: true, conditioningTracking: true, pullupTracking: true, rehabTracking: true, threeWeekReviews: true }
    state.value.athletes.push({ id: athleteId, displayName: input.displayName.trim(), age: input.age, height: input.height, sex: input.sex, capabilities, preferences: { bodyweightTrackingEnabled: !bodybuilding, units: 'imperial' } })
    state.value.programEnrollments.push({
      id: `${athleteId}-${input.starter}-enrollment`,
      athleteId,
      templateId: bodybuilding ? 'rabbit-glute-leg-bodybuilding' : 'oscar-v2-powerbuilding',
      name: program.name,
      startedAt: input.startedAt,
      activeWeek: 1,
      status: 'active',
      program,
    })
    if (bodybuilding) {
      state.value.goals.push(
        { id: `${athleteId}-glutes`, athleteId, name: 'Build glutes', category: 'hypertrophy', active: true },
        { id: `${athleteId}-legs`, athleteId, name: 'Build legs', category: 'hypertrophy', active: true },
        { id: `${athleteId}-lean`, athleteId, name: 'Stay lean', category: 'body_composition', active: true },
      )
    } else {
      state.value.goals.push(
        { id: `${athleteId}-bench`, athleteId, name: 'Bench strength', category: 'strength', active: true },
        { id: `${athleteId}-deadlift`, athleteId, name: 'Deadlift strength', category: 'strength', active: true },
      )
      state.value.strengthGoals.push(
        { athleteId, lift: 'bench', trainingMax: 315, target: 405, unit: 'lb' },
        { athleteId, lift: 'deadlift', trainingMax: 405, target: 475, unit: 'lb' },
      )
    }
    state.value.activeAthleteId = athleteId
    return athleteId
  }

  function updateActiveAthlete(changes: Partial<Pick<AthleteProfile, 'displayName' | 'age' | 'sex' | 'height' | 'capabilities' | 'preferences'>>) {
    Object.assign(activeAthlete.value, changes)
  }

  function replaceState(nextState: MultiAthleteState) {
    state.value = structuredClone(nextState)
  }

  function deleteAthlete(athleteId: string) {
    state.value = deleteAthleteData(state.value, athleteId)
  }

  watch(state, (nextState) => trainingPersistenceService.save(nextState), { deep: true })

  return {
    state,
    activeAthlete,
    activeEnrollment,
    isBodybuildingAthlete,
    activeWeek,
    workouts,
    athleteGoals,
    strengthGoals,
    completedWorkouts,
    totalMinutes,
    nextWorkout,
    athleteWorkoutLogs,
    athleteConditioningLogs,
    athleteRehabLogs,
    athletePullupLogs,
    athleteNutritionLogs,
    athleteWeeklyCheckIns,
    athleteThreeWeekReviews,
    athleteRabbitCoachRecommendations,
    athleteRabbitMeasurementLogs,
    athleteWeeklyCoachReports,
    athleteExerciseLibrary,
    switchAthlete,
    toggleWorkout,
    getWorkoutLog,
    openWorkoutLog,
    refreshWorkoutLogPrescription,
    updateWorkoutSet,
    updateWorkoutExerciseNotes,
    updateWorkoutLog,
    updateWorkoutPain,
    setActiveWeek,
    setTrainingMax,
    editProgramWeek,
    editWorkoutTemplate,
    replaceWorkoutExercise,
    addCustomExercise,
    updateCustomExercise,
    deleteCustomExercise,
    startNewBlock,
    resetActiveEnrollment,
    addConditioningLog,
    addRehabLog,
    addPullupLog,
    addNutritionLog,
    addWeeklyCheckIn,
    addThreeWeekReview,
    setBodyweightTracking,
    addRabbitCoachRecommendation,
    addRabbitMeasurementLog,
    addWeeklyCoachReport,
    createAthlete,
    updateActiveAthlete,
    replaceState,
    deleteAthlete,
    reset,
  }
})
