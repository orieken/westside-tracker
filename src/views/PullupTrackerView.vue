<script setup lang="ts">
import { computed, reactive } from 'vue'
import { storeToRefs } from 'pinia'

import { getPullupProgress } from '@/services/pullups'
import { useTrainingStore } from '@/stores/training'

const store = useTrainingStore()
const { activeAthlete, athletePullupLogs } = storeToRefs(store)
const form = reactive({ date: new Date().toISOString().slice(0, 10), strictReps: 0, assistedReps: 0, assistanceWeight: 0, notes: '' })
const progress = computed(() => getPullupProgress(athletePullupLogs.value))
function submit() { store.addPullupLog({ ...form }) }
</script>

<template>
  <div class="mx-auto max-w-5xl"><p class="eyebrow">{{ activeAthlete.displayName }} · Goal 10–12 strict</p><h1 class="mt-3 font-display text-5xl font-black uppercase tracking-tight">Pullup progress</h1>
    <section class="mt-7 grid gap-4 sm:grid-cols-3"><article class="panel p-5"><p class="metric-number">{{ progress.latest }}</p><p class="eyebrow mt-2">Latest strict</p></article><article class="panel p-5"><p class="metric-number">{{ progress.best }}</p><p class="eyebrow mt-2">Best strict</p></article><article class="panel p-5"><p class="metric-number">{{ progress.percent }}%</p><p class="eyebrow mt-2">To first target</p></article></section>
    <form class="panel mt-6 grid gap-4 p-6 sm:grid-cols-2" @submit.prevent="submit"><label class="eyebrow">Date<input v-model="form.date" type="date" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Strict reps<input v-model.number="form.strictReps" type="number" min="0" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Assisted reps<input v-model.number="form.assistedReps" type="number" min="0" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><label class="eyebrow">Assistance weight<input v-model.number="form.assistanceWeight" type="number" min="0" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label><button class="rounded-xl bg-acid px-4 py-3 font-bold text-ink sm:col-span-2">Log pullups</button></form>
  </div>
</template>
