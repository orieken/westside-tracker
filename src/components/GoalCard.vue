<script setup lang="ts">
import type { StrengthGoal } from '@/types/training'

const props = defineProps<{ goal: StrengthGoal }>()
const progress = Math.round((props.goal.trainingMax / props.goal.target) * 100)
</script>

<template>
  <article class="panel overflow-hidden p-5">
    <div class="flex items-start justify-between">
      <div>
        <p class="eyebrow">{{ goal.lift }} target</p>
        <p class="metric-number mt-3">{{ goal.trainingMax }}<span class="ml-1 text-base tracking-normal text-zinc-500">LB</span></p>
      </div>
      <p class="font-display text-2xl font-black text-acid">{{ progress }}%</p>
    </div>
    <div class="mt-5 h-1.5 overflow-hidden rounded-full bg-ink">
      <div class="h-full rounded-full bg-acid" :style="{ width: `${progress}%` }" />
    </div>
    <p class="mt-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
      {{ goal.target - goal.trainingMax }} lb to {{ goal.target }}
    </p>
  </article>
</template>
