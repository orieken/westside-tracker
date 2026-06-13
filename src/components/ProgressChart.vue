<script setup lang="ts">
import { computed } from 'vue'

import type { TrendPoint } from '@/services/history'

const props = withDefaults(defineProps<{ title: string; subtitle: string; points: TrendPoint[]; unit?: string; targetMin?: number; targetMax?: number }>(), { unit: '' })
const width = 640
const height = 220
const padding = 28
const values = computed(() => props.points.map((point) => point.value))
const minValue = computed(() => Math.min(...values.value, props.targetMin ?? Infinity))
const maxValue = computed(() => Math.max(...values.value, props.targetMax ?? -Infinity))
const range = computed(() => Math.max(maxValue.value - minValue.value, 1))
const coordinates = computed(() => props.points.map((point, index) => ({
  ...point,
  x: props.points.length === 1 ? width / 2 : padding + index * ((width - padding * 2) / (props.points.length - 1)),
  y: height - padding - ((point.value - minValue.value) / range.value) * (height - padding * 2),
})))
const polyline = computed(() => coordinates.value.map((point) => `${point.x},${point.y}`).join(' '))
const targetY = (value: number) => height - padding - ((value - minValue.value) / range.value) * (height - padding * 2)
</script>

<template>
  <article class="panel overflow-hidden p-5">
    <div class="flex items-start justify-between gap-4">
      <div><p class="eyebrow">{{ subtitle }}</p><h2 class="mt-2 font-display text-2xl font-black uppercase">{{ title }}</h2></div>
      <p v-if="points.length" class="font-display text-3xl font-black text-acid">{{ points[points.length - 1].value.toLocaleString() }}<span class="ml-1 text-xs text-zinc-600">{{ unit }}</span></p>
    </div>
    <div v-if="points.length" class="mt-5 overflow-x-auto">
      <svg :viewBox="`0 0 ${width} ${height}`" class="min-w-[34rem]">
        <line v-if="targetMin !== undefined" :x1="padding" :x2="width - padding" :y1="targetY(targetMin)" :y2="targetY(targetMin)" class="stroke-rust/50" stroke-dasharray="6 6" />
        <line v-if="targetMax !== undefined" :x1="padding" :x2="width - padding" :y1="targetY(targetMax)" :y2="targetY(targetMax)" class="stroke-rust/50" stroke-dasharray="6 6" />
        <polyline :points="polyline" fill="none" class="stroke-acid" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
        <g v-for="point in coordinates" :key="`${point.label}-${point.x}`">
          <circle :cx="point.x" :cy="point.y" r="5" class="fill-ink stroke-acid" stroke-width="3" />
          <text :x="point.x" :y="height - 7" text-anchor="middle" class="fill-zinc-600 text-[10px] font-bold">{{ point.label }}</text>
        </g>
      </svg>
    </div>
    <p v-else class="mt-5 rounded-xl border border-dashed border-line p-6 text-sm text-zinc-600">Log data to begin this trend.</p>
  </article>
</template>
