<script setup lang="ts">
import { computed, reactive } from 'vue'
import { storeToRefs } from 'pinia'

import { calculateConditioningCompliance } from '@/services/conditioning'
import { calculateReadiness } from '@/services/readiness'
import { createThreeWeekReview } from '@/services/review'
import { useTrainingStore } from '@/stores/training'

const store = useTrainingStore()
const { activeAthlete, activeEnrollment, athleteWeeklyCheckIns, athleteThreeWeekReviews, athleteNutritionLogs, athleteConditioningLogs } = storeToRefs(store)
const form = reactive({ weekNumber: activeEnrollment.value.activeWeek, date: new Date().toISOString().slice(0, 10), bodyweight: 230, waistInches: 0, sleepAverage: 7, soreness: 3, hipPain: 0, backPain: 0, motivation: 8, rightCalfRaises: 0, pullupsMax: 5, cardioMinutes: 0, notes: '' })
const compliance = computed(() => calculateConditioningCompliance(athleteConditioningLogs.value, form.weekNumber, 'bike'))
const preview = computed(() => calculateReadiness({ ...form, id: 'preview', athleteId: activeAthlete.value.id }, compliance.value))
const latestReview = computed(() => athleteThreeWeekReviews.value[athleteThreeWeekReviews.value.length - 1])

function saveCheckIn() { store.addWeeklyCheckIn({ ...form }) }
function generateReview() {
  const review = createThreeWeekReview(activeAthlete.value.id, athleteWeeklyCheckIns.value, athleteNutritionLogs.value, compliance.value)
  store.addThreeWeekReview(review)
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <p class="eyebrow">{{ activeAthlete.displayName }} · Weekly decision system</p><h1 class="mt-3 font-display text-5xl font-black uppercase tracking-tight">Readiness + review</h1>
    <section class="mt-7 grid gap-4 sm:grid-cols-3"><article class="panel p-5"><p class="metric-number capitalize">{{ preview.readiness }}</p><p class="eyebrow mt-2">Current readiness · {{ preview.score }}</p></article><article class="panel p-5"><p class="metric-number">{{ athleteWeeklyCheckIns.length }}</p><p class="eyebrow mt-2">Check-ins saved</p></article><article class="panel p-5"><p class="metric-number capitalize">{{ latestReview?.decision.replace('_', ' ') ?? '—' }}</p><p class="eyebrow mt-2">Latest decision</p></article></section>
    <div class="mt-6 grid gap-6 xl:grid-cols-[1fr_0.8fr]">
      <form class="panel grid gap-4 p-6 sm:grid-cols-2" @submit.prevent="saveCheckIn"><label class="eyebrow">Week<input v-model.number="form.weekNumber" type="number" min="1" max="16" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Date<input v-model="form.date" type="date" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Bodyweight<input v-model.number="form.bodyweight" type="number" step="0.1" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Sleep average<input v-model.number="form.sleepAverage" type="number" step="0.1" min="0" max="12" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Soreness 0–10<input v-model.number="form.soreness" type="number" min="0" max="10" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Motivation 0–10<input v-model.number="form.motivation" type="number" min="0" max="10" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Hip pain 0–10<input v-model.number="form.hipPain" type="number" min="0" max="10" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Back pain 0–10<input v-model.number="form.backPain" type="number" min="0" max="10" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Right calf raises<input v-model.number="form.rightCalfRaises" type="number" min="0" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Max strict pullups<input v-model.number="form.pullupsMax" type="number" min="0" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><button class="rounded-xl bg-acid px-4 py-3 font-bold text-ink sm:col-span-2">Save weekly check-in</button></form>
      <aside class="panel p-6"><p class="eyebrow">Deterministic coach</p><h2 class="mt-3 font-display text-3xl font-black uppercase">{{ latestReview?.recommendation.summary ?? 'Save a check-in, then generate a review.' }}</h2><ul class="mt-5 space-y-2 text-sm text-zinc-400"><li v-for="reason in preview.reasons" :key="reason">{{ reason }}</li></ul><button :disabled="!athleteWeeklyCheckIns.length" class="mt-6 w-full rounded-xl border border-acid px-4 py-3 font-bold text-acid disabled:opacity-30" @click="generateReview">Generate 3-week review</button><p v-if="latestReview?.recommendation.safetyWarning" class="mt-4 text-sm text-rust">{{ latestReview.recommendation.safetyWarning }}</p></aside>
    </div>
  </div>
</template>
