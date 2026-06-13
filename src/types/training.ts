export type TrainingFocus = 'max-effort' | 'dynamic-effort' | 'accessory' | 'recovery' | 'conditioning'
export type ExerciseCategory = 'bench' | 'deadlift' | 'accessory' | 'conditioning' | 'recovery'
export type BarSpeedFeel = 'fast' | 'good' | 'slow' | 'grind'
export type MuscleGroup =
  | 'chest'
  | 'triceps'
  | 'back'
  | 'lats'
  | 'shoulders'
  | 'biceps'
  | 'posterior-chain'
  | 'hamstrings'
  | 'quads'
  | 'core'
  | 'glutes'
  | 'full-body'

export interface AthleteCapabilities {
  strengthTracking: boolean
  bodyCompositionTracking: boolean
  nutritionTracking: boolean
  conditioningTracking: boolean
  pullupTracking: boolean
  rehabTracking: boolean
  threeWeekReviews: boolean
}

export interface AthletePreferences {
  bodyweightTrackingEnabled: boolean
  units: 'imperial' | 'metric'
}

export interface AthleteProfile {
  id: string
  displayName: string
  age: number
  sex?: 'female' | 'male' | 'other' | 'unspecified'
  height?: string
  capabilities: AthleteCapabilities
  preferences: AthletePreferences
}

export interface Exercise {
  id: string
  name: string
  category: ExerciseCategory
  muscleGroups: MuscleGroup[]
  description: string
  cues: string[]
}

export interface AthleteExercise extends Exercise {
  athleteId: string
}

export interface ExerciseSet {
  id: string
  reps: number
  weight?: number
  percentage?: number
  rpe?: number
  barSpeedFeel?: BarSpeedFeel
  completed: boolean
  note?: string
}

export interface WorkoutExercise {
  exerciseId: string
  sets: ExerciseSet[]
  notes?: string
  intensity?: string
  rest?: string
  progression?: string
  substitutions?: string[]
}

export type WorkoutBlockType = 'warmup' | 'max_effort' | 'dynamic_effort' | 'supplemental' | 'hypertrophy' | 'rehab' | 'conditioning' | 'recovery'

export interface WorkoutBlock {
  id: string
  title: string
  type: WorkoutBlockType
  notes?: string
  exercises: WorkoutExercise[]
}

export interface WorkoutDay {
  id: string
  dayLabel: string
  title: string
  focus: TrainingFocus
  completed: boolean
  durationMinutes: number
  actualDurationMinutes?: number
  notes?: string
  pain?: PainScores
  exercises: WorkoutExercise[]
  blocks?: WorkoutBlock[]
}

export interface PainScores {
  back: number
  hip: number
  elbowShoulder: number
}

export interface StrengthGoal {
  athleteId: string
  lift: 'bench' | 'deadlift'
  trainingMax: number
  target: number
  unit: 'lb'
}

export interface ProgramGoal {
  id: string
  athleteId: string
  name: string
  category: 'strength' | 'hypertrophy' | 'body_composition' | 'conditioning' | 'performance' | 'rehab' | 'adherence'
  startingValue?: string | number
  targetValue?: string | number
  targetRange?: { min: number; max: number }
  targetWeek?: number
  unit?: string
  active: boolean
}

export interface ProgramWeek {
  weekNumber: number
  phase: string
  maxEffortBench: string
  dynamicEffortBench: string
  benchAccessories: string
  maxEffortLower: string
  dynamicEffortLower: string
  workouts: WorkoutDay[]
}

export interface TrainingProgram {
  id: string
  name: string
  startedAt: string
  durationWeeks: number
  weeks: ProgramWeek[]
}

export interface ProgramTemplate {
  id: string
  name: string
  version: string
  durationMode: 'fixed_block' | 'recurring_split'
  durationWeeks?: number
  weeks: ProgramWeek[]
}

export interface ProgramEnrollment {
  id: string
  athleteId: string
  templateId: string
  name: string
  startedAt: string
  activeWeek: number
  status: 'active' | 'completed' | 'archived'
  program: TrainingProgram
}

export interface WorkoutSetLog {
  id: string
  prescriptionSetId: string
  plannedReps: number
  plannedPercentage?: number
  actualReps?: number
  weight?: number
  rpe?: number
  barSpeedFeel?: BarSpeedFeel
  completed: boolean
  notes?: string
}

export interface WorkoutExerciseLog {
  id: string
  exerciseId: string
  exerciseName: string
  sets: WorkoutSetLog[]
  notes?: string
  blockTitle?: string
  blockType?: WorkoutBlockType
  intensity?: string
  rest?: string
  progression?: string
  substitutions?: string[]
}

export interface WorkoutLog {
  id: string
  athleteId: string
  programEnrollmentId: string
  resolvedWeek: number
  workoutDayId: string
  date: string
  titleSnapshot: string
  dayLabelSnapshot: string
  focusSnapshot: TrainingFocus
  exercises: WorkoutExerciseLog[]
  durationMinutes?: number
  pain: PainScores
  completed: boolean
  notes?: string
  createdAt: string
  updatedAt: string
}

export type TrainingWeek = ProgramWeek

export interface CardioSession {
  id: string
  date: string
  durationMinutes: number
  modality: string
  averageHeartRate?: number
  maxHeartRate?: number
  perceivedEffort?: number
  notes?: string
  backDiscomfort?: number
  hipDiscomfort?: number
}

export interface RecoveryEntry {
  id: string
  date: string
  sleepHours: number
  sleepQuality: number
  soreness: number
  stress: number
  motivation: number
  pain: PainScores
  readinessScore?: number
}

export interface NutritionEntry {
  id: string
  date: string
  bodyweight?: number
  bodyFatPercent?: number
  calories?: number
  proteinGrams?: number
  carbGrams?: number
  fatGrams?: number
  trainingDay: boolean
}

export interface GluteActivationEntry {
  id: string
  date: string
  completed: boolean
  hipPain: number
  backPain: number
  activationFeel: 'poor' | 'okay' | 'good' | 'great'
}

export type ConditioningModality = 'bike' | 'ruck' | 'walk' | 'other'

export interface ConditioningTarget {
  weekStart: number
  weekEnd: number
  modality: ConditioningModality
  sessionsPerWeek: number
  durationMinutes: number
  heartRateMin?: number
  heartRateMax?: number
  ruckWeight?: number
}

export interface ConditioningLog {
  id: string
  athleteId: string
  weekNumber: number
  date: string
  modality: ConditioningModality
  durationMinutes: number
  averageHeartRate?: number
  perceivedEffort?: number
  ruckWeight?: number
  backDiscomfort?: number
  hipDiscomfort?: number
  notes?: string
}

export interface BilateralMetric {
  left: number
  right: number
}

export interface RehabLog {
  id: string
  athleteId: string
  date: string
  calfRaiseReps: BilateralMetric
  gluteBridgeHoldSeconds: BilateralMetric
  singleLegBalanceSeconds: BilateralMetric
  hipRotationNotes?: string
  backPain: number
  hipPain: number
  notes?: string
}

export interface PullupProgressLog {
  id: string
  athleteId: string
  date: string
  strictReps: number
  assistedReps?: number
  assistanceWeight?: number
  notes?: string
}

export interface NutritionTargets {
  calorieMin: number
  calorieMax: number
  proteinMin: number
  proteinMax: number
  carbMin: number
  carbMax: number
  fatMin: number
  fatMax: number
  weeklyDeficitTarget: number
}

export interface NutritionLog {
  id: string
  athleteId: string
  date: string
  bodyweight?: number
  waistInches?: number
  calories?: number
  proteinGrams?: number
  carbGrams?: number
  fatGrams?: number
  trainingDay: boolean
  mealNotes?: string
}

export interface WeeklyCheckIn {
  id: string
  athleteId: string
  weekNumber: number
  date: string
  bodyweight?: number
  waistInches?: number
  sleepAverage: number
  soreness: number
  hipPain: number
  backPain: number
  motivation: number
  rightCalfRaises: number
  pullupsMax: number
  cardioMinutes: number
  notes?: string
}

export interface ReadinessResult {
  score: number
  readiness: 'green' | 'yellow' | 'red'
  reasons: string[]
}

export interface OscarCoachRecommendation {
  readiness: ReadinessResult['readiness']
  summary: string
  benchAdjustment: string
  deadliftAdjustment: string
  conditioningAdjustment: string
  rehabAdjustment: string
  nutritionAdjustment: string
  safetyWarning?: string
}

export type ReviewDecision = 'continue' | 'reduce_volume' | 'deload'

export interface ThreeWeekReview {
  id: string
  athleteId: string
  endingWeek: number
  createdAt: string
  decision: ReviewDecision
  readiness: ReadinessResult
  bodyweightTrend: string
  pullupTrend: string
  hipStatus: string
  calfStatus: string
  cardioCompliance: number
  recommendation: OscarCoachRecommendation
}

export type RabbitSplitCategory = 'glute_strength' | 'upper_body' | 'quad_glute' | 'glute_hamstrings' | 'optional_conditioning'

export interface RabbitCoachRecommendation {
  id: string
  athleteId: string
  generatedAt: string
  readiness: ReadinessResult['readiness']
  summary: string
  adherenceAdjustment: string
  recoveryAdjustment: string
  conditioningAdjustment?: string
  safetyWarning?: string
}

export interface RabbitMeasurementLog {
  id: string
  athleteId: string
  date: string
  hipGluteInches?: number
  waistInches?: number
  progressPhotoReference?: string
  notes?: string
}

export interface RabbitVolumeSummary {
  glutes: number
  quads: number
  hamstrings: number
  shoulders: number
  back: number
  arms: number
  core: number
}

export interface WeeklyReview {
  weekNumber: number
  completedWorkoutIds: string[]
  missedWorkoutIds: string[]
  notes?: string
}

export interface WeeklyRecommendation {
  summary: string
  benchAdjustment: string
  deadliftAdjustment: string
  accessoryAdjustment: string
  cardioAdjustment: string
  recoveryWarning?: string
  nextWeekFocus: string[]
}

export interface LegacyTrainingState {
  profile: {
    id: string
    name: string
    age: number
    benchTarget: number
    deadliftTarget: number
  }
  goals: StrengthGoal[]
  activeWeekNumber: number
  program: TrainingProgram
  cardioSessions: CardioSession[]
  recoveryEntries: RecoveryEntry[]
  nutritionEntries: NutritionEntry[]
  gluteActivationEntries: GluteActivationEntry[]
  weeklyReviews: WeeklyReview[]
}

export interface MultiAthleteState {
  schemaVersion: 3
  activeAthleteId: string
  athletes: AthleteProfile[]
  goals: ProgramGoal[]
  strengthGoals: StrengthGoal[]
  programTemplates: ProgramTemplate[]
  programEnrollments: ProgramEnrollment[]
  workoutLogs: WorkoutLog[]
  cardioSessions: Array<CardioSession & { athleteId: string }>
  recoveryEntries: Array<RecoveryEntry & { athleteId: string }>
  nutritionEntries: Array<NutritionEntry & { athleteId: string }>
  gluteActivationEntries: Array<GluteActivationEntry & { athleteId: string }>
  weeklyReviews: Array<WeeklyReview & { athleteId: string }>
  conditioningLogs: ConditioningLog[]
  rehabLogs: RehabLog[]
  pullupLogs: PullupProgressLog[]
  nutritionLogs: NutritionLog[]
  weeklyCheckIns: WeeklyCheckIn[]
  threeWeekReviews: ThreeWeekReview[]
  rabbitCoachRecommendations: RabbitCoachRecommendation[]
  rabbitMeasurementLogs: RabbitMeasurementLog[]
  customExercises: AthleteExercise[]
  weeklyCoachReports: WeeklyCoachReport[]
}

export interface CompleteBackup {
  kind: 'complete-backup'
  schemaVersion: 3
  exportedAt: string
  state: MultiAthleteState
}

export interface AthletePackage {
  kind: 'athlete-package'
  schemaVersion: 3
  exportedAt: string
  athlete: AthleteProfile
  goals: ProgramGoal[]
  strengthGoals: StrengthGoal[]
  programTemplates: ProgramTemplate[]
  programEnrollments: ProgramEnrollment[]
  workoutLogs: WorkoutLog[]
  cardioSessions: Array<CardioSession & { athleteId: string }>
  recoveryEntries: Array<RecoveryEntry & { athleteId: string }>
  nutritionEntries: Array<NutritionEntry & { athleteId: string }>
  gluteActivationEntries: Array<GluteActivationEntry & { athleteId: string }>
  weeklyReviews: Array<WeeklyReview & { athleteId: string }>
  conditioningLogs: ConditioningLog[]
  rehabLogs: RehabLog[]
  pullupLogs: PullupProgressLog[]
  nutritionLogs: NutritionLog[]
  weeklyCheckIns: WeeklyCheckIn[]
  threeWeekReviews: ThreeWeekReview[]
  rabbitCoachRecommendations: RabbitCoachRecommendation[]
  rabbitMeasurementLogs: RabbitMeasurementLog[]
  customExercises: AthleteExercise[]
  weeklyCoachReports: WeeklyCoachReport[]
}

export interface DataPreview {
  kind: CompleteBackup['kind'] | AthletePackage['kind']
  athleteNames: string[]
  recordCount: number
  collisionAthleteIds: string[]
}

export type TrainingState = MultiAthleteState
export type UserProfile = AthleteProfile

export interface CoachRecommendation {
  id: string
  title: string
  rationale: string
  priority: 'low' | 'medium' | 'high'
}

export interface WeeklyCoachReport {
  id: string
  athleteId: string
  generatedAt: string
  summary: string
  readiness: ReadinessResult
  adherencePercent: number
  recommendations: CoachRecommendation[]
}

export type TrainingDay = WorkoutDay
export type WorkoutSet = ExerciseSet
