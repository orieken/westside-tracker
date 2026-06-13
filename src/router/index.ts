import { createRouter, createWebHistory } from 'vue-router'

import DashboardView from '@/views/DashboardView.vue'
import ConditioningView from '@/views/ConditioningView.vue'
import AthleteSettingsView from '@/views/AthleteSettingsView.vue'
import DataManagementView from '@/views/DataManagementView.vue'
import ExerciseLibraryView from '@/views/ExerciseLibraryView.vue'
import NutritionView from '@/views/NutritionView.vue'
import ProgramView from '@/views/ProgramView.vue'
import PullupTrackerView from '@/views/PullupTrackerView.vue'
import RehabTrackerView from '@/views/RehabTrackerView.vue'
import RabbitReadinessView from '@/views/RabbitReadinessView.vue'
import RabbitMetricsView from '@/views/RabbitMetricsView.vue'
import ReviewView from '@/views/ReviewView.vue'
import TrainingHistoryView from '@/views/TrainingHistoryView.vue'
import WorkoutLoggerView from '@/views/WorkoutLoggerView.vue'
import WeeklyCoachView from '@/views/WeeklyCoachView.vue'
import { useTrainingStore } from '@/stores/training'
import type { AthleteCapabilities } from '@/types/training'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/athletes/oscar' },
    { path: '/athletes/:athleteId', name: 'dashboard', component: DashboardView },
    { path: '/athletes/:athleteId/program', name: 'program', component: ProgramView },
    { path: '/athletes/:athleteId/history', name: 'history', component: TrainingHistoryView },
    { path: '/athletes/:athleteId/coach', name: 'weekly-coach', component: WeeklyCoachView },
    { path: '/athletes/:athleteId/workouts/:workoutId', name: 'workout', component: WorkoutLoggerView },
    { path: '/athletes/:athleteId/exercises', name: 'exercises', component: ExerciseLibraryView },
    { path: '/athletes/:athleteId/conditioning', name: 'conditioning', component: ConditioningView, meta: { capability: 'conditioningTracking' } },
    { path: '/athletes/:athleteId/rehab', name: 'rehab', component: RehabTrackerView, meta: { capability: 'rehabTracking' } },
    { path: '/athletes/:athleteId/pullups', name: 'pullups', component: PullupTrackerView, meta: { capability: 'pullupTracking' } },
    { path: '/athletes/:athleteId/nutrition', name: 'nutrition', component: NutritionView, meta: { capability: 'nutritionTracking' } },
    { path: '/athletes/:athleteId/review', name: 'review', component: ReviewView, meta: { capability: 'threeWeekReviews' } },
    { path: '/athletes/:athleteId/readiness', name: 'rabbit-readiness', component: RabbitReadinessView },
    { path: '/athletes/:athleteId/metrics', name: 'rabbit-metrics', component: RabbitMetricsView },
    { path: '/athletes/:athleteId/settings', name: 'athlete-settings', component: AthleteSettingsView },
    { path: '/athletes/:athleteId/data', name: 'data-management', component: DataManagementView },
    { path: '/:pathMatch(.*)*', redirect: '/athletes/oscar' },
  ],
})

router.beforeEach((to) => {
  const athleteId = typeof to.params.athleteId === 'string' ? to.params.athleteId : undefined
  const capability = to.meta.capability as keyof AthleteCapabilities | undefined
  if (!athleteId || !capability) return true
  const athlete = useTrainingStore().state.athletes.find((item) => item.id === athleteId)
  return athlete?.capabilities[capability] ? true : { name: 'dashboard', params: { athleteId } }
})

export default router
