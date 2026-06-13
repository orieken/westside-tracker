<script setup lang="ts">
import { ArrowLeftIcon, CheckIcon } from '@heroicons/vue/24/outline'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import { useTrainingStore } from '@/stores/training'
import { calculateWorkoutVolume, estimatedOneRepMax, topSet } from '@/services/workoutLog'
import type { BarSpeedFeel, PainScores, WorkoutSetLog } from '@/types/training'

const route = useRoute()
const trainingStore = useTrainingStore()
const { activeAthlete } = storeToRefs(trainingStore)
const workoutId = computed(() => String(route.params.workoutId))
const log = computed(() => trainingStore.openWorkoutLog(workoutId.value))
const volume = computed(() => (log.value ? calculateWorkoutVolume(log.value) : 0))
const bestSet = computed(() => (log.value ? topSet(log.value) : null))
const painWarning = computed(() => log.value && Math.max(log.value.pain.back, log.value.pain.hip, log.value.pain.elbowShoulder) >= 5)
const speedOptions: BarSpeedFeel[] = ['fast', 'good', 'slow', 'grind']

function numericValue(event: Event) {
  const value = (event.target as HTMLInputElement).value
  return value === '' ? undefined : Number(value)
}

function updateSet(exerciseLogId: string, set: WorkoutSetLog, changes: Partial<WorkoutSetLog>) {
  if (log.value) trainingStore.updateWorkoutSet(log.value.id, exerciseLogId, set.id, changes)
}

function updatePain(key: keyof PainScores, event: Event) {
  if (!log.value) return
  trainingStore.updateWorkoutPain(log.value.id, { ...log.value.pain, [key]: Number((event.target as HTMLInputElement).value) })
}
</script>

<template>
  <div v-if="log" class="mx-auto max-w-6xl">
    <RouterLink :to="{ name: 'program', params: { athleteId: activeAthlete.id } }" class="inline-flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-acid">
      <ArrowLeftIcon class="size-4" /> Back to program
    </RouterLink>
    <button v-if="!log.completed" class="ml-4 text-sm font-bold text-rust hover:text-chalk" @click="trainingStore.refreshWorkoutLogPrescription(workoutId)">
      Refresh from current program
    </button>

    <header class="mt-6 mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p class="eyebrow">{{ activeAthlete.displayName }} · {{ log.dayLabelSnapshot }} · Week {{ log.resolvedWeek }}</p>
        <h1 class="mt-3 font-display text-5xl font-black uppercase tracking-[-0.06em] sm:text-7xl">{{ log.titleSnapshot }}</h1>
      </div>
      <div class="flex gap-3">
        <div class="panel px-4 py-3">
          <p class="eyebrow">Volume</p>
          <p class="mt-1 font-display text-2xl font-black">{{ volume.toLocaleString() }} LB</p>
        </div>
        <div class="panel px-4 py-3">
          <p class="eyebrow">Est. 1RM</p>
          <p class="mt-1 font-display text-2xl font-black text-acid">{{ bestSet ? estimatedOneRepMax(bestSet) : '—' }}</p>
        </div>
      </div>
    </header>

    <section class="space-y-5">
      <article v-for="exercise in log.exercises" :key="exercise.id" class="panel overflow-hidden">
        <div class="border-b border-line bg-ink/40 p-5">
          <p class="eyebrow">{{ activeAthlete.id !== 'rabbit' && exercise.blockTitle ? `${exercise.blockTitle} · ` : '' }}{{ exercise.sets.length }} planned sets</p>
          <h2 class="mt-2 font-display text-3xl font-black uppercase tracking-tight">{{ exercise.exerciseName }}</h2>
          <div v-if="exercise.intensity || exercise.rest" class="mt-2 flex flex-wrap gap-2 text-xs font-bold uppercase tracking-wider text-acid">
            <span v-if="exercise.intensity">Intensity: {{ exercise.intensity }}</span>
            <span v-if="exercise.rest">Rest: {{ exercise.rest }}</span>
          </div>
          <p v-if="exercise.notes" class="mt-2 text-sm leading-6 text-zinc-500">{{ exercise.notes }}</p>
          <p v-if="exercise.progression" class="mt-2 text-sm font-semibold text-acid">Progression: {{ exercise.progression }}</p>
          <p v-if="exercise.substitutions?.length" class="mt-1 text-xs text-zinc-600">Substitutions: {{ exercise.substitutions.join(' · ') }}</p>
          <input
            :value="exercise.notes"
            placeholder="Exercise notes..."
            class="mt-3 w-full rounded-xl border-line bg-panel text-sm text-chalk placeholder:text-zinc-700 focus:border-acid focus:ring-acid"
            @change="trainingStore.updateWorkoutExerciseNotes(log.id, exercise.id, ($event.target as HTMLInputElement).value)"
          />
        </div>
        <div class="divide-y divide-line">
          <div v-for="(set, setIndex) in exercise.sets" :key="set.id" class="grid gap-3 p-4 md:grid-cols-[auto_1fr_1fr_1fr_1.2fr] md:items-end">
            <button
              class="grid size-11 place-items-center rounded-xl border transition"
              :class="set.completed ? 'border-acid bg-acid text-ink' : 'border-line text-zinc-600 hover:border-acid hover:text-acid'"
              :aria-label="`Complete set ${setIndex + 1}`"
              @click="updateSet(exercise.id, set, { completed: !set.completed })"
            >
              <CheckIcon class="size-5" />
            </button>
            <label>
              <span class="eyebrow">Reps · planned {{ set.plannedReps }}<template v-if="set.plannedPercentage"> @ {{ set.plannedPercentage }}%</template></span>
              <input :value="set.actualReps" type="number" min="0" class="mt-1 w-full rounded-xl border-line bg-ink text-chalk focus:border-acid focus:ring-acid" @change="updateSet(exercise.id, set, { actualReps: numericValue($event) })" />
            </label>
            <label>
              <span class="eyebrow">Weight</span>
              <input :value="set.weight" type="number" min="0" class="mt-1 w-full rounded-xl border-line bg-ink text-chalk focus:border-acid focus:ring-acid" @change="updateSet(exercise.id, set, { weight: numericValue($event) })" />
            </label>
            <label>
              <span class="eyebrow">RPE</span>
              <input :value="set.rpe" type="number" min="1" max="10" step="0.5" class="mt-1 w-full rounded-xl border-line bg-ink text-chalk focus:border-acid focus:ring-acid" @change="updateSet(exercise.id, set, { rpe: numericValue($event) })" />
            </label>
            <label>
              <span class="eyebrow">Bar speed / feel</span>
              <select :value="set.barSpeedFeel" class="mt-1 w-full rounded-xl border-line bg-ink text-chalk focus:border-acid focus:ring-acid" @change="updateSet(exercise.id, set, { barSpeedFeel: ($event.target as HTMLSelectElement).value as BarSpeedFeel })">
                <option value="">Not logged</option>
                <option v-for="option in speedOptions" :key="option" :value="option">{{ option }}</option>
              </select>
            </label>
          </div>
        </div>
      </article>
    </section>

    <section class="panel mt-6 grid gap-5 p-5 lg:grid-cols-3">
      <label>
        <span class="eyebrow">Actual duration</span>
        <input :value="log.durationMinutes" type="number" min="0" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk focus:border-acid focus:ring-acid" @change="trainingStore.updateWorkoutLog(log.id, { durationMinutes: numericValue($event) })" />
      </label>
      <label>
        <span class="eyebrow">Back pain · {{ log.pain.back }}/10</span>
        <input :value="log.pain.back" type="range" min="0" max="10" class="mt-4 w-full accent-lime-300" @input="updatePain('back', $event)" />
      </label>
      <label>
        <span class="eyebrow">Hip pain · {{ log.pain.hip }}/10</span>
        <input :value="log.pain.hip" type="range" min="0" max="10" class="mt-4 w-full accent-lime-300" @input="updatePain('hip', $event)" />
      </label>
      <label>
        <span class="eyebrow">Elbow / shoulder pain · {{ log.pain.elbowShoulder }}/10</span>
        <input :value="log.pain.elbowShoulder" type="range" min="0" max="10" class="mt-4 w-full accent-lime-300" @input="updatePain('elbowShoulder', $event)" />
      </label>
      <label class="lg:col-span-2">
        <span class="eyebrow">Workout notes</span>
        <textarea :value="log.notes" rows="3" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk focus:border-acid focus:ring-acid" @change="trainingStore.updateWorkoutLog(log.id, { notes: ($event.target as HTMLTextAreaElement).value })" />
      </label>
    </section>
    <p v-if="painWarning" class="mt-4 rounded-xl border border-rust/50 bg-rust/10 p-4 text-sm text-rust">
      Pain is elevated. Consider reducing load or stopping the painful movement, and consult a qualified professional if symptoms persist or worsen.
    </p>

    <div class="mt-6 flex items-center justify-between rounded-2xl border border-line bg-panel p-4">
      <p class="text-sm text-zinc-500">Every change autosaves to {{ activeAthlete.displayName }}'s private workout history.</p>
      <button class="rounded-xl px-5 py-3 text-xs font-black uppercase tracking-wider" :class="log.completed ? 'bg-acid text-ink' : 'bg-rust text-ink'" @click="trainingStore.updateWorkoutLog(log.id, { completed: !log.completed })">
        {{ log.completed ? 'Workout complete' : 'Mark workout complete' }}
      </button>
    </div>
  </div>

  <div v-else class="mx-auto max-w-3xl panel p-8">
    <h1 class="font-display text-4xl font-black uppercase">Workout not found</h1>
    <p class="mt-3 text-zinc-500">This workout is not available in the active athlete's current schedule.</p>
  </div>
</template>
