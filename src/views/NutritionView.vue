<script setup lang="ts">
import { computed, reactive } from 'vue'
import { storeToRefs } from 'pinia'

import { calculateAverageBodyweight, calculateNutritionCompliance, hasBodyweightStall, oscarNutritionTargets } from '@/services/nutrition'
import { useTrainingStore } from '@/stores/training'

const store = useTrainingStore()
const { activeAthlete, athleteNutritionLogs } = storeToRefs(store)
const form = reactive({ date: new Date().toISOString().slice(0, 10), bodyweight: 230, waistInches: 0, calories: 2600, proteinGrams: 285, carbGrams: 200, fatGrams: 70, trainingDay: true, mealNotes: '' })
const averageWeight = computed(() => calculateAverageBodyweight(athleteNutritionLogs.value))
const compliance = computed(() => calculateNutritionCompliance(athleteNutritionLogs.value))
const stalled = computed(() => hasBodyweightStall(athleteNutritionLogs.value))
function submit() { store.addNutritionLog({ ...form }) }
</script>

<template>
  <div class="mx-auto max-w-6xl"><p class="eyebrow">{{ activeAthlete.displayName }} · Daily fueling</p><h1 class="mt-3 font-display text-5xl font-black uppercase tracking-tight">Nutrition</h1>
    <section class="mt-7 grid gap-4 sm:grid-cols-3"><article class="panel p-5"><p class="metric-number">{{ averageWeight ?? '—' }}</p><p class="eyebrow mt-2">Average bodyweight</p></article><article class="panel p-5"><p class="metric-number">{{ compliance }}%</p><p class="eyebrow mt-2">Calories + protein compliance</p></article><article class="panel p-5"><p class="metric-number">{{ stalled ? 'Flag' : 'Clear' }}</p><p class="eyebrow mt-2">Weight stall check</p></article></section>
    <p class="mt-5 text-sm text-zinc-500">Targets: {{ oscarNutritionTargets.calorieMin }}–{{ oscarNutritionTargets.calorieMax }} kcal · {{ oscarNutritionTargets.proteinMin }}–{{ oscarNutritionTargets.proteinMax }}g protein · {{ oscarNutritionTargets.carbMin }}–{{ oscarNutritionTargets.carbMax }}g carbs · {{ oscarNutritionTargets.fatMin }}–{{ oscarNutritionTargets.fatMax }}g fat</p>
    <form class="panel mt-6 grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4" @submit.prevent="submit"><label class="eyebrow">Date<input v-model="form.date" type="date" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Bodyweight<input v-model.number="form.bodyweight" type="number" step="0.1" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Waist inches<input v-model.number="form.waistInches" type="number" step="0.1" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Calories<input v-model.number="form.calories" type="number" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Protein<input v-model.number="form.proteinGrams" type="number" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Carbs<input v-model.number="form.carbGrams" type="number" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Fat<input v-model.number="form.fatGrams" type="number" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="flex items-center gap-2 self-end pb-3 text-sm font-bold"><input v-model="form.trainingDay" type="checkbox" class="rounded border-line bg-ink text-acid" /> Training day</label><button class="rounded-xl bg-acid px-4 py-3 font-bold text-ink sm:col-span-2 lg:col-span-4">Log nutrition</button></form>
  </div>
</template>
