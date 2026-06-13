<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import ProgressChart from '@/components/ProgressChart.vue'
import {
  bodyweightTrend,
  conditioningMinutesTrend,
  exerciseEstimatedMaxTrend,
  measurementTrend,
  rabbitGluteSetTrend,
  readinessTrend,
  summarizeWorkoutHistory,
  workoutVolumeTrend,
} from '@/services/history'
import { calculateWorkoutVolume, estimatedOneRepMax, topSet } from '@/services/workoutLog'
import { useTrainingStore } from '@/stores/training'

const store = useTrainingStore()
const {
  activeAthlete,
  isBodybuildingAthlete,
  athleteWorkoutLogs,
  athleteConditioningLogs,
  athleteNutritionLogs,
  athleteWeeklyCheckIns,
  athleteThreeWeekReviews,
  athleteRabbitCoachRecommendations,
  athleteRabbitMeasurementLogs,
  athleteWeeklyCoachReports,
} = storeToRefs(store)

const sortedLogs = computed(() => athleteWorkoutLogs.value.slice().sort((a, b) => b.date.localeCompare(a.date)))
const summary = computed(() => summarizeWorkoutHistory(athleteWorkoutLogs.value))
const readiness = computed(() => readinessTrend(athleteWeeklyCheckIns.value))
const conditioning = computed(() => conditioningMinutesTrend(athleteConditioningLogs.value))
const bodyweight = computed(() => bodyweightTrend(athleteNutritionLogs.value))
const trainingVolume = computed(() => workoutVolumeTrend(athleteWorkoutLogs.value))
const bench = computed(() => exerciseEstimatedMaxTrend(athleteWorkoutLogs.value, ['competition-bench']))
const deadlift = computed(() => exerciseEstimatedMaxTrend(athleteWorkoutLogs.value, ['competition-deadlift']))
const hipThrust = computed(() => exerciseEstimatedMaxTrend(athleteWorkoutLogs.value, ['hip-thrust']))
const hackSquat = computed(() => exerciseEstimatedMaxTrend(athleteWorkoutLogs.value, ['hack-squat']))
const hipGlute = computed(() => measurementTrend(athleteRabbitMeasurementLogs.value, 'hipGluteInches'))
const waist = computed(() => measurementTrend(athleteRabbitMeasurementLogs.value, 'waistInches'))
const gluteSets = computed(() => rabbitGluteSetTrend(athleteWorkoutLogs.value))
</script>

<template>
  <div class="mx-auto max-w-7xl">
    <header class="mb-8">
      <p class="eyebrow">{{ activeAthlete.displayName }} · Athlete-scoped records</p>
      <h1 class="mt-3 font-display text-5xl font-black uppercase tracking-[-0.06em] sm:text-7xl">Training history</h1>
      <p class="mt-4 max-w-2xl text-sm leading-6 text-zinc-500">Completed sessions, performance trends, recovery signals, and recommendations in one place.</p>
    </header>

    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <article class="panel p-5"><p class="metric-number">{{ summary.completed }}</p><p class="eyebrow mt-2">Completed workouts</p></article>
      <article class="panel p-5"><p class="metric-number">{{ summary.total }}</p><p class="eyebrow mt-2">Workout logs</p></article>
      <article class="panel p-5"><p class="metric-number">{{ summary.minutes.toLocaleString() }}</p><p class="eyebrow mt-2">Completed minutes</p></article>
      <article class="panel p-5"><p class="metric-number">{{ summary.volume.toLocaleString() }}</p><p class="eyebrow mt-2">Logged volume · lb</p></article>
    </section>

    <section class="mt-8 grid gap-5 xl:grid-cols-2">
      <template v-if="!isBodybuildingAthlete">
        <ProgressChart title="Competition Bench" subtitle="Estimated 1RM trend" :points="bench" unit="lb" />
        <ProgressChart title="Competition Deadlift" subtitle="Estimated 1RM trend" :points="deadlift" unit="lb" />
        <ProgressChart title="Bodyweight" subtitle="Nutrition log trend" :points="bodyweight" unit="lb" />
        <ProgressChart title="Training Volume" subtitle="Completed weighted work" :points="trainingVolume" unit="lb" />
      </template>
      <template v-else>
        <ProgressChart title="Hip Thrust" subtitle="Estimated 1RM trend" :points="hipThrust" unit="lb" />
        <ProgressChart title="Hack Squat" subtitle="Estimated 1RM trend" :points="hackSquat" unit="lb" />
        <ProgressChart title="Weekly Glute Sets" subtitle="Specialization volume" :points="gluteSets" unit="sets" :target-min="30" :target-max="40" />
        <ProgressChart title="Hip / Glute Measurement" subtitle="Body composition trend" :points="hipGlute" unit="in" />
        <ProgressChart title="Waist Measurement" subtitle="Stay-lean trend" :points="waist" unit="in" />
      </template>
      <ProgressChart title="Readiness" subtitle="Weekly recovery score" :points="readiness" :target-min="75" />
      <ProgressChart title="Conditioning Minutes" subtitle="Session duration trend" :points="conditioning" unit="min" />
    </section>

    <section class="mt-10 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
      <div>
        <p class="eyebrow">Workout archive</p>
        <h2 class="mt-2 font-display text-3xl font-black uppercase">All logged sessions</h2>
        <div v-if="sortedLogs.length" class="mt-4 space-y-3">
          <article v-for="log in sortedLogs" :key="log.id" class="panel grid gap-4 p-4 sm:grid-cols-[1fr_auto_auto] sm:items-center">
            <div><p class="eyebrow">{{ log.date }} · Week {{ log.resolvedWeek }}</p><h3 class="mt-2 font-display text-xl font-black uppercase">{{ log.titleSnapshot }}</h3><p v-if="log.notes" class="mt-2 text-sm text-zinc-500">{{ log.notes }}</p></div>
            <div class="text-sm"><p class="eyebrow">Volume</p><p class="mt-1 font-bold">{{ calculateWorkoutVolume(log).toLocaleString() }} lb</p></div>
            <div class="text-sm"><p class="eyebrow">Top estimated 1RM</p><p class="mt-1 font-bold text-acid">{{ topSet(log) ? estimatedOneRepMax(topSet(log)!) : '—' }}</p><p class="mt-1 text-xs" :class="log.completed ? 'text-acid' : 'text-rust'">{{ log.completed ? 'Complete' : 'In progress' }}</p></div>
          </article>
        </div>
        <p v-else class="panel mt-4 p-8 text-sm text-zinc-600">No workouts logged yet.</p>
      </div>

      <aside>
        <p class="eyebrow">Recommendation archive</p>
        <h2 class="mt-2 font-display text-3xl font-black uppercase">Coach history</h2>
        <div v-if="athleteWeeklyCoachReports.length" class="mt-4 space-y-3">
          <article v-for="report in athleteWeeklyCoachReports.slice().reverse()" :key="report.id" class="panel p-4">
            <p class="eyebrow">{{ report.generatedAt.slice(0, 10) }} · {{ report.readiness.readiness }} · {{ report.adherencePercent }}%</p>
            <p class="mt-3 text-sm font-semibold leading-6">{{ report.summary }}</p>
          </article>
        </div>
        <div v-else-if="isBodybuildingAthlete && athleteRabbitCoachRecommendations.length" class="mt-4 space-y-3">
          <article v-for="recommendation in athleteRabbitCoachRecommendations.slice().reverse()" :key="recommendation.id" class="panel p-4">
            <p class="eyebrow">{{ recommendation.generatedAt.slice(0, 10) }} · {{ recommendation.readiness }}</p>
            <p class="mt-3 text-sm font-semibold leading-6">{{ recommendation.summary }}</p>
            <p class="mt-2 text-xs leading-5 text-zinc-500">{{ recommendation.adherenceAdjustment }}</p>
          </article>
        </div>
        <div v-else-if="!isBodybuildingAthlete && athleteThreeWeekReviews.length" class="mt-4 space-y-3">
          <article v-for="review in athleteThreeWeekReviews.slice().reverse()" :key="review.id" class="panel p-4">
            <p class="eyebrow">Ending week {{ review.endingWeek }} · {{ review.decision.replace('_', ' ') }}</p>
            <p class="mt-3 text-sm font-semibold leading-6">{{ review.recommendation.summary }}</p>
          </article>
        </div>
        <p v-else class="panel mt-4 p-6 text-sm text-zinc-600">Generate readiness recommendations or reviews to build this archive.</p>
      </aside>
    </section>
  </div>
</template>
