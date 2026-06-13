<script setup lang="ts">
import { CheckIcon } from '@heroicons/vue/24/outline'

import { exercises } from '@/data/exercises'
import type { TrainingDay } from '@/types/training'

defineProps<{ workout: TrainingDay; compact?: boolean; athleteId?: string; bodybuilding?: boolean }>()
defineEmits<{ toggle: [id: string] }>()

const exerciseName = (exerciseId: string) => exercises.find((exercise) => exercise.id === exerciseId)?.name ?? exerciseId
const prescription = (exercise: TrainingDay['exercises'][number]) => `${exercise.sets.length} × ${exercise.sets[0]?.reps ?? '—'}`
</script>

<template>
  <article class="panel flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:border-zinc-600">
    <div class="flex items-start justify-between gap-3">
      <div>
        <p class="eyebrow">{{ workout.dayLabel }} · {{ workout.focus.replace('-', ' ') }}</p>
        <h3 class="mt-2 font-display text-2xl font-black uppercase tracking-tight text-chalk">{{ workout.title }}</h3>
      </div>
      <button
        class="grid size-8 shrink-0 place-items-center rounded-full border transition"
        :class="workout.completed ? 'border-acid bg-acid text-ink' : 'border-line text-zinc-600 hover:border-acid hover:text-acid'"
        :aria-label="`Mark ${workout.title} ${workout.completed ? 'incomplete' : 'complete'}`"
        @click="$emit('toggle', workout.id)"
      >
        <CheckIcon class="size-4" />
      </button>
    </div>

    <div v-if="!compact && bodybuilding" class="mt-5 space-y-2 border-t border-line pt-4">
      <div v-for="(exercise, index) in workout.exercises" :key="`${exercise.exerciseId}-${index}`" class="flex items-center justify-between gap-4 text-sm">
        <span class="text-zinc-300">{{ exerciseName(exercise.exerciseId) }}</span>
        <span class="shrink-0 font-semibold text-zinc-600">{{ prescription(exercise) }}</span>
      </div>
    </div>
    <div v-else-if="!compact && workout.blocks?.length" class="mt-5 space-y-2 border-t border-line pt-4">
      <div v-for="block in workout.blocks" :key="block.id" class="flex items-center justify-between gap-4 text-sm">
        <span class="text-zinc-300">{{ block.title }}</span>
        <span class="shrink-0 font-semibold text-zinc-600">{{ block.exercises.length }} {{ block.exercises.length === 1 ? 'exercise' : 'exercises' }}</span>
      </div>
    </div>
    <div v-else-if="!compact" class="mt-5 space-y-2 border-t border-line pt-4">
      <div v-for="exercise in workout.exercises" :key="exercise.exerciseId" class="flex items-center justify-between gap-4 text-sm">
        <span class="text-zinc-300">{{ exerciseName(exercise.exerciseId) }}</span>
        <span class="shrink-0 font-semibold text-zinc-600">{{ exercise.sets.length }} sets</span>
      </div>
      <p v-if="workout.exercises.length === 0" class="text-sm text-zinc-600">No scheduled work. Recover fully.</p>
    </div>

    <div class="mt-auto flex items-center justify-between pt-5 text-xs font-bold uppercase tracking-wider text-zinc-600">
      <span>{{ workout.durationMinutes || '—' }} min</span>
      <RouterLink
        v-if="athleteId"
        :to="{ name: 'workout', params: { athleteId, workoutId: workout.id } }"
        class="text-acid transition hover:text-chalk"
      >
        Log workout
      </RouterLink>
      <span v-else :class="workout.completed ? 'text-acid' : ''">{{ workout.completed ? 'Complete' : 'Planned' }}</span>
    </div>
  </article>
</template>
