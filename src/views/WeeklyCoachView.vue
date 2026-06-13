<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { generateWeeklyCoachReport } from '@/services/coach'
import { useTrainingStore } from '@/stores/training'

const store = useTrainingStore()
const { activeAthlete, athleteWeeklyCoachReports } = storeToRefs(store)
const latest = computed(() => athleteWeeklyCoachReports.value[athleteWeeklyCoachReports.value.length - 1])

function generate() {
  store.addWeeklyCoachReport(generateWeeklyCoachReport(store.state, activeAthlete.value.id))
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <header class="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div><p class="eyebrow">{{ activeAthlete.displayName }} · Deterministic weekly decision</p><h1 class="mt-3 font-display text-5xl font-black uppercase tracking-tight">Weekly coach</h1><p class="mt-4 max-w-2xl text-sm leading-6 text-zinc-500">Combines workout adherence, readiness, pain, conditioning, nutrition, rehab, measurements, and program-specific targets.</p></div>
      <button class="rounded-xl bg-acid px-5 py-3 font-bold text-ink" @click="generate">Generate weekly report</button>
    </header>

    <section v-if="latest" class="mt-8">
      <div class="grid gap-4 sm:grid-cols-3">
        <article class="panel p-5"><p class="metric-number capitalize">{{ latest.readiness.readiness }}</p><p class="eyebrow mt-2">Readiness · {{ latest.readiness.score }}</p></article>
        <article class="panel p-5"><p class="metric-number">{{ latest.adherencePercent }}%</p><p class="eyebrow mt-2">Current adherence</p></article>
        <article class="panel p-5"><p class="metric-number">{{ latest.recommendations.length }}</p><p class="eyebrow mt-2">Recommendations</p></article>
      </div>
      <article class="panel mt-6 border-acid/30 p-6"><p class="eyebrow">Weekly decision · {{ latest.generatedAt.slice(0, 10) }}</p><h2 class="mt-3 font-display text-4xl font-black uppercase">{{ latest.summary }}</h2><ul class="mt-5 space-y-2 text-sm text-zinc-400"><li v-for="reason in latest.readiness.reasons" :key="reason">{{ reason }}</li></ul></article>
      <section class="mt-6 grid gap-4 md:grid-cols-2">
        <article v-for="item in latest.recommendations" :key="item.id" class="panel p-5" :class="item.priority === 'high' ? 'border-rust/50' : item.priority === 'medium' ? 'border-acid/30' : ''">
          <p class="eyebrow" :class="item.priority === 'high' ? 'text-rust' : ''">{{ item.priority }} priority</p>
          <h3 class="mt-3 font-display text-2xl font-black uppercase">{{ item.title }}</h3>
          <p class="mt-3 text-sm leading-6 text-zinc-500">{{ item.rationale }}</p>
        </article>
      </section>
    </section>
    <p v-else class="panel mt-8 p-8 text-sm text-zinc-500">Generate the first report after logging this week’s training and recovery signals.</p>

    <section v-if="athleteWeeklyCoachReports.length > 1" class="mt-10">
      <p class="eyebrow">Report history</p><h2 class="mt-2 font-display text-3xl font-black uppercase">Previous weekly decisions</h2>
      <div class="mt-4 space-y-3"><article v-for="report in athleteWeeklyCoachReports.slice(0, -1).reverse()" :key="report.id" class="panel p-4"><p class="eyebrow">{{ report.generatedAt.slice(0, 10) }} · {{ report.readiness.readiness }} · {{ report.adherencePercent }}%</p><p class="mt-2 text-sm font-semibold">{{ report.summary }}</p></article></div>
    </section>
  </div>
</template>
