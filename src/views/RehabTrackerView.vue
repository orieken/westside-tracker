<script setup lang="ts">
import { computed, reactive } from 'vue'
import { storeToRefs } from 'pinia'

import { calculateRightSideRatio, getPainWarning, hasRehabPlateau, rightSideTrend } from '@/services/rehab'
import { useTrainingStore } from '@/stores/training'

const store = useTrainingStore()
const { activeAthlete, athleteRehabLogs } = storeToRefs(store)
const form = reactive({ date: new Date().toISOString().slice(0, 10), calfRaiseReps: { left: 0, right: 0 }, gluteBridgeHoldSeconds: { left: 0, right: 0 }, singleLegBalanceSeconds: { left: 0, right: 0 }, hipRotationNotes: '', backPain: 0, hipPain: 0, notes: '' })
const latest = computed(() => {
  const logs = athleteRehabLogs.value.slice().sort((a, b) => a.date.localeCompare(b.date))
  return logs[logs.length - 1]
})
const warning = computed(() => getPainWarning(athleteRehabLogs.value))
const calfTrend = computed(() => rightSideTrend(athleteRehabLogs.value, (log) => log.calfRaiseReps))
const plateau = computed(() => hasRehabPlateau(athleteRehabLogs.value, (log) => log.calfRaiseReps))
function submit() { store.addRehabLog(structuredClone(form)) }
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <p class="eyebrow">{{ activeAthlete.displayName }} · Bilateral progress</p><h1 class="mt-3 font-display text-5xl font-black uppercase tracking-tight">Rehab tracker</h1>
    <p v-if="warning" class="mt-6 rounded-xl border border-rust/50 bg-rust/10 p-4 text-sm text-rust">{{ warning }}</p>
    <section class="mt-6 grid gap-4 sm:grid-cols-3"><article class="panel p-5"><p class="metric-number">{{ latest ? `${calculateRightSideRatio(latest.calfRaiseReps)}%` : '—' }}</p><p class="eyebrow mt-2">Right calf ratio</p></article><article class="panel p-5"><p class="metric-number">{{ calfTrend > 0 ? `+${calfTrend}` : calfTrend }}</p><p class="eyebrow mt-2">Right calf trend</p></article><article class="panel p-5"><p class="metric-number">{{ plateau ? 'Flag' : 'Clear' }}</p><p class="eyebrow mt-2">Plateau check</p></article></section>
    <form class="panel mt-6 grid gap-5 p-6" @submit.prevent="submit">
      <label class="eyebrow">Date<input v-model="form.date" type="date" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
      <div><p class="eyebrow">Calf raise reps</p><div class="mt-2 grid grid-cols-2 gap-3"><input v-model.number="form.calfRaiseReps.left" type="number" placeholder="Left" class="rounded-xl border-line bg-ink text-chalk" /><input v-model.number="form.calfRaiseReps.right" type="number" placeholder="Right" class="rounded-xl border-line bg-ink text-chalk" /></div></div>
      <div><p class="eyebrow">Glute bridge hold (sec)</p><div class="mt-2 grid grid-cols-2 gap-3"><input v-model.number="form.gluteBridgeHoldSeconds.left" type="number" placeholder="Left" class="rounded-xl border-line bg-ink text-chalk" /><input v-model.number="form.gluteBridgeHoldSeconds.right" type="number" placeholder="Right" class="rounded-xl border-line bg-ink text-chalk" /></div></div>
      <div><p class="eyebrow">Single-leg balance (sec)</p><div class="mt-2 grid grid-cols-2 gap-3"><input v-model.number="form.singleLegBalanceSeconds.left" type="number" placeholder="Left" class="rounded-xl border-line bg-ink text-chalk" /><input v-model.number="form.singleLegBalanceSeconds.right" type="number" placeholder="Right" class="rounded-xl border-line bg-ink text-chalk" /></div></div>
      <div class="grid grid-cols-2 gap-3"><label class="eyebrow">Back pain<input v-model.number="form.backPain" type="number" min="0" max="10" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Hip pain<input v-model.number="form.hipPain" type="number" min="0" max="10" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label></div>
      <label class="eyebrow">Hip rotation notes<textarea v-model="form.hipRotationNotes" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
      <button class="rounded-xl bg-acid px-4 py-3 font-bold text-ink">Log rehab check</button>
    </form>
  </div>
</template>
