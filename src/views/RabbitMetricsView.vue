<script setup lang="ts">
import { computed, reactive } from 'vue'
import { storeToRefs } from 'pinia'

import { calculateRabbitWeeklySets, getRabbitLiftTrend, getRabbitMeasurementTrend, rabbitVolumeTargets } from '@/services/rabbit'
import { useTrainingStore } from '@/stores/training'

const store = useTrainingStore()
const { activeAthlete, athleteWorkoutLogs, athleteRabbitMeasurementLogs } = storeToRefs(store)
const form = reactive({ date: new Date().toISOString().slice(0, 10), hipGluteInches: undefined as number | undefined, waistInches: undefined as number | undefined, progressPhotoReference: '', notes: '' })
const volume = computed(() => calculateRabbitWeeklySets(athleteWorkoutLogs.value))
const hipTrend = computed(() => getRabbitMeasurementTrend(athleteRabbitMeasurementLogs.value, 'hipGluteInches'))
const waistTrend = computed(() => getRabbitMeasurementTrend(athleteRabbitMeasurementLogs.value, 'waistInches'))
const lifts = computed(() => [
  { name: 'Hip thrust', ...getRabbitLiftTrend(athleteWorkoutLogs.value, 'hip-thrust') },
  { name: 'Bulgarian split squat', ...getRabbitLiftTrend(athleteWorkoutLogs.value, 'bulgarian-split-squat') },
  { name: 'Hack squat', ...getRabbitLiftTrend(athleteWorkoutLogs.value, 'hack-squat') },
  { name: 'Leg press', ...getRabbitLiftTrend(athleteWorkoutLogs.value, 'leg-press') },
])
function submit() { store.addRabbitMeasurementLog({ ...form }) }
</script>

<template>
  <div class="mx-auto max-w-7xl">
    <p class="eyebrow">{{ activeAthlete.displayName }} · Progress beyond the scale</p><h1 class="mt-3 font-display text-5xl font-black uppercase tracking-tight">Metrics</h1>
    <section class="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <article class="panel p-5"><p class="metric-number">{{ hipTrend.latest ?? '—' }}</p><p class="eyebrow mt-2">Hip / glute inches <span v-if="hipTrend.latest">· {{ hipTrend.change >= 0 ? '+' : '' }}{{ hipTrend.change }}</span></p></article>
      <article class="panel p-5"><p class="metric-number">{{ waistTrend.latest ?? '—' }}</p><p class="eyebrow mt-2">Waist inches <span v-if="waistTrend.latest">· {{ waistTrend.change >= 0 ? '+' : '' }}{{ waistTrend.change }}</span></p></article>
      <article class="panel p-5"><p class="metric-number">{{ volume.glutes }}</p><p class="eyebrow mt-2">Glute sets · target {{ rabbitVolumeTargets.glutes.min }}–{{ rabbitVolumeTargets.glutes.max }}</p></article>
      <article class="panel p-5"><p class="metric-number">{{ volume.quads + volume.hamstrings }}</p><p class="eyebrow mt-2">Quad + hamstring sets</p></article>
    </section>
    <section class="mt-7 grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
      <form class="panel grid gap-4 p-6" @submit.prevent="submit">
        <p class="eyebrow">Measurement check-in</p>
        <label class="eyebrow">Date<input v-model="form.date" type="date" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
        <label class="eyebrow">Hip / glute inches<input v-model.number="form.hipGluteInches" type="number" step="0.1" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
        <label class="eyebrow">Waist inches<input v-model.number="form.waistInches" type="number" step="0.1" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
        <label class="eyebrow">Progress photo reference<input v-model="form.progressPhotoReference" placeholder="Filename, album, or private reference" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
        <label class="eyebrow">Notes<textarea v-model="form.notes" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
        <button class="rounded-xl bg-acid px-4 py-3 font-bold text-ink">Save measurement check-in</button>
      </form>
      <div class="space-y-6">
        <section><p class="eyebrow">Weekly working sets</p><div class="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><article v-for="(target, metric) in rabbitVolumeTargets" :key="metric" class="panel p-4"><p class="font-display text-3xl font-black">{{ volume[metric] }}</p><p class="eyebrow mt-1 capitalize">{{ metric }} · {{ target.min }}–{{ target.max }}</p></article></div></section>
        <section><p class="eyebrow">Key lift trends</p><div class="mt-3 grid gap-3 sm:grid-cols-2"><article v-for="lift in lifts" :key="lift.name" class="panel p-4"><p class="eyebrow">{{ lift.name }}</p><p class="mt-2 font-display text-3xl font-black">{{ lift.latest ?? '—' }}<span v-if="lift.latest" class="text-sm text-zinc-600"> lb</span></p><p class="mt-1 text-xs text-zinc-500">Best {{ lift.best ?? '—' }} · Change {{ lift.change >= 0 ? '+' : '' }}{{ lift.change }}</p></article></div></section>
        <section v-if="athleteRabbitMeasurementLogs.length"><p class="eyebrow">Measurement history</p><div class="mt-3 space-y-2"><article v-for="log in athleteRabbitMeasurementLogs.slice().reverse()" :key="log.id" class="panel p-4 text-sm text-zinc-400">{{ log.date }} · Hip/glute {{ log.hipGluteInches ?? '—' }} · Waist {{ log.waistInches ?? '—' }}<span v-if="log.progressPhotoReference"> · Photo: {{ log.progressPhotoReference }}</span></article></div></section>
      </div>
    </section>
  </div>
</template>
