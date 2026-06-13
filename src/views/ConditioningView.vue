<script setup lang="ts">
import { computed, reactive } from 'vue'
import { storeToRefs } from 'pinia'

import { calculateAverageZone2HeartRate, calculateConditioningCompliance, getConditioningTarget } from '@/services/conditioning'
import { useTrainingStore } from '@/stores/training'
import type { ConditioningModality } from '@/types/training'

const store = useTrainingStore()
const { activeAthlete, activeEnrollment, isBodybuildingAthlete, athleteConditioningLogs } = storeToRefs(store)
const form = reactive({ date: new Date().toISOString().slice(0, 10), modality: 'bike' as ConditioningModality, durationMinutes: 30, averageHeartRate: 120, perceivedEffort: 5, ruckWeight: 0, backDiscomfort: 0, hipDiscomfort: 0, notes: '' })
const isRabbit = computed(() => isBodybuildingAthlete.value)
const target = computed(() => isRabbit.value ? undefined : getConditioningTarget(activeEnrollment.value.activeWeek, form.modality))
const bikeCompliance = computed(() => isRabbit.value ? athleteConditioningLogs.value.filter((log) => log.modality === 'bike').length : calculateConditioningCompliance(athleteConditioningLogs.value, activeEnrollment.value.activeWeek, 'bike'))
const ruckCompliance = computed(() => isRabbit.value ? athleteConditioningLogs.value.filter((log) => log.modality === 'ruck' || log.modality === 'walk').length : calculateConditioningCompliance(athleteConditioningLogs.value, activeEnrollment.value.activeWeek, 'ruck'))
const averageHeartRate = computed(() => calculateAverageZone2HeartRate(athleteConditioningLogs.value))

function submit() {
  store.addConditioningLog({ ...form, weekNumber: activeEnrollment.value.activeWeek })
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <p class="eyebrow">{{ activeAthlete.displayName }} · Week {{ activeEnrollment.activeWeek }}</p>
    <h1 class="mt-3 font-display text-5xl font-black uppercase tracking-tight">Conditioning</h1>
    <section class="mt-7 grid gap-4 sm:grid-cols-3">
      <article class="panel p-5"><p class="metric-number">{{ bikeCompliance }}{{ isRabbit ? '' : '%' }}</p><p class="eyebrow mt-2">{{ isRabbit ? 'Optional bike sessions' : 'Bike compliance' }}</p></article>
      <article class="panel p-5"><p class="metric-number">{{ ruckCompliance }}{{ isRabbit ? '' : '%' }}</p><p class="eyebrow mt-2">{{ isRabbit ? 'Optional walk / ruck sessions' : 'Ruck compliance' }}</p></article>
      <article class="panel p-5"><p class="metric-number">{{ averageHeartRate ?? '—' }}</p><p class="eyebrow mt-2">Average Zone 2 HR</p></article>
    </section>
    <section class="mt-6 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <form class="panel grid gap-4 p-6" @submit.prevent="submit">
        <div><p class="eyebrow">{{ isRabbit ? 'Optional conditioning' : 'Current target' }}</p><p class="mt-2 text-sm text-zinc-400">{{ isRabbit ? 'Log conditioning only when it supports recovery and the core split.' : `${target?.sessionsPerWeek ?? 0}× ${target?.durationMinutes ?? 0} min` }} <span v-if="target?.heartRateMin">· HR {{ target.heartRateMin }}–{{ target.heartRateMax }}</span><span v-if="target?.ruckWeight !== undefined">· {{ target.ruckWeight }} lb</span></p></div>
        <label class="eyebrow">Date<input v-model="form.date" type="date" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
        <label class="eyebrow">Modality<select v-model="form.modality" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk"><option value="bike">Bike</option><option value="ruck">Ruck</option><option value="walk">Walk</option><option value="other">Other</option></select></label>
        <label class="eyebrow">Minutes<input v-model.number="form.durationMinutes" type="number" min="1" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
        <label class="eyebrow">Average heart rate<input v-model.number="form.averageHeartRate" type="number" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
        <label v-if="form.modality === 'ruck'" class="eyebrow">Ruck weight<input v-model.number="form.ruckWeight" type="number" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
        <button class="rounded-xl bg-acid px-4 py-3 font-bold text-ink">Log session</button>
      </form>
      <div><p class="eyebrow">Recent sessions</p><div class="mt-3 space-y-3"><article v-for="log in athleteConditioningLogs.slice().reverse()" :key="log.id" class="panel flex items-center justify-between p-4"><div><p class="font-bold capitalize">{{ log.modality }} · {{ log.durationMinutes }} min</p><p class="mt-1 text-xs text-zinc-500">{{ log.date }} · Week {{ log.weekNumber }}</p></div><p class="text-sm font-bold text-acid">{{ log.averageHeartRate ? `${log.averageHeartRate} bpm` : 'No HR' }}</p></article><p v-if="!athleteConditioningLogs.length" class="panel p-6 text-zinc-500">No conditioning sessions logged yet.</p></div></div>
    </section>
  </div>
</template>
