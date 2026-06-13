<script setup lang="ts">
import { computed, reactive } from 'vue'
import { storeToRefs } from 'pinia'

import { generateRabbitCoachRecommendation } from '@/services/coach'
import { calculateRabbitAdherence, calculateRabbitWeeklySets, getRabbitLiftTrend, getRabbitMeasurementTrend } from '@/services/rabbit'
import { calculateReadiness } from '@/services/readiness'
import { useTrainingStore } from '@/stores/training'

const store = useTrainingStore()
const { activeAthlete, athleteWeeklyCheckIns, athleteWorkoutLogs, athleteConditioningLogs, athleteRabbitCoachRecommendations, athleteRabbitMeasurementLogs } = storeToRefs(store)
const form = reactive({ weekNumber: 1, date: new Date().toISOString().slice(0, 10), bodyweight: undefined as number | undefined, sleepAverage: 7, soreness: 3, hipPain: 0, backPain: 0, motivation: 8, rightCalfRaises: 0, pullupsMax: 0, cardioMinutes: 0, notes: '' })
const adherence = computed(() => calculateRabbitAdherence(athleteWorkoutLogs.value))
const readiness = computed(() => calculateReadiness({ ...form, id: 'preview', athleteId: activeAthlete.value.id }, adherence.value.percent))
const latestRecommendation = computed(() => athleteRabbitCoachRecommendations.value[athleteRabbitCoachRecommendations.value.length - 1])
const weeklySets = computed(() => calculateRabbitWeeklySets(athleteWorkoutLogs.value))
const waistTrend = computed(() => getRabbitMeasurementTrend(athleteRabbitMeasurementLogs.value, 'waistInches'))
const strengthIncreasing = computed(() => ['hip-thrust', 'bulgarian-split-squat', 'hack-squat', 'leg-press'].some((exerciseId) => getRabbitLiftTrend(athleteWorkoutLogs.value, exerciseId).change > 0))

function save() {
  store.addWeeklyCheckIn({ ...form })
  const recent = athleteWeeklyCheckIns.value.slice().sort((a, b) => a.date.localeCompare(b.date))
  const previous = recent[recent.length - 2]
  const painWorsening = Boolean(previous && (form.hipPain > previous.hipPain || form.backPain > previous.backPain))
  store.addRabbitCoachRecommendation(generateRabbitCoachRecommendation({
    readiness: readiness.value,
    adherencePercent: adherence.value.percent,
    conditioningEnabled: activeAthlete.value.capabilities.conditioningTracking,
    conditioningSessions: athleteConditioningLogs.value.length,
    painWorsening,
    gluteSets: weeklySets.value.glutes,
    waistChange: waistTrend.value.change,
    strengthIncreasing: strengthIncreasing.value,
  }))
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <p class="eyebrow">{{ activeAthlete.displayName }} · General recovery guidance</p><h1 class="mt-3 font-display text-5xl font-black uppercase tracking-tight">Readiness</h1>
    <section class="mt-7 grid gap-4 sm:grid-cols-3"><article class="panel p-5"><p class="metric-number capitalize">{{ readiness.readiness }}</p><p class="eyebrow mt-2">Readiness · {{ readiness.score }}</p></article><article class="panel p-5"><p class="metric-number">{{ adherence.percent }}%</p><p class="eyebrow mt-2">Core split adherence</p></article><article class="panel p-5"><p class="metric-number">{{ athleteWeeklyCheckIns.length }}</p><p class="eyebrow mt-2">Check-ins saved</p></article></section>
    <div class="mt-6 grid gap-6 xl:grid-cols-[1fr_0.8fr]">
      <form class="panel grid gap-4 p-6 sm:grid-cols-2" @submit.prevent="save">
        <label class="eyebrow">Date<input v-model="form.date" type="date" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
        <label v-if="activeAthlete.preferences.bodyweightTrackingEnabled" class="eyebrow">Optional bodyweight<input v-model.number="form.bodyweight" type="number" step="0.1" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
        <label class="eyebrow">Sleep average<input v-model.number="form.sleepAverage" type="number" step="0.1" min="0" max="12" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Soreness 0–10<input v-model.number="form.soreness" type="number" min="0" max="10" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Motivation 0–10<input v-model.number="form.motivation" type="number" min="0" max="10" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Hip pain 0–10<input v-model.number="form.hipPain" type="number" min="0" max="10" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Back pain 0–10<input v-model.number="form.backPain" type="number" min="0" max="10" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
        <button class="rounded-xl bg-acid px-4 py-3 font-bold text-ink sm:col-span-2">Save check-in + recommendation</button>
      </form>
      <aside class="panel p-6"><p class="eyebrow">{{ activeAthlete.displayName }} coach</p><h2 class="mt-3 font-display text-3xl font-black uppercase">{{ latestRecommendation?.summary ?? 'Save a check-in for recovery guidance.' }}</h2><p class="mt-5 text-sm leading-6 text-zinc-400">{{ latestRecommendation?.adherenceAdjustment ?? 'Recommendations stay focused on recovery and adherence—no invented nutrition or hypertrophy rules.' }}</p><p v-if="latestRecommendation?.safetyWarning" class="mt-4 text-sm text-rust">{{ latestRecommendation.safetyWarning }}</p></aside>
    </div>
  </div>
</template>
