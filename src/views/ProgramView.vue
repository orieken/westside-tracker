<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'

import WorkoutCard from '@/components/WorkoutCard.vue'
import { getRabbitSplitCategory } from '@/services/rabbit'
import { useTrainingStore } from '@/stores/training'

const trainingStore = useTrainingStore()
const { activeAthlete, activeEnrollment, activeWeek, isBodybuildingAthlete, strengthGoals, workouts, athleteExerciseLibrary } = storeToRefs(trainingStore)
const selectedWeekNumber = ref(activeEnrollment.value.activeWeek)
const newBlockDate = ref(new Date().toISOString().slice(0, 10))
const selectedWeek = computed(() => activeEnrollment.value.program.weeks.find((week) => week.weekNumber === selectedWeekNumber.value) ?? activeEnrollment.value.program.weeks[0])

watch(
  () => activeAthlete.value.id,
  () => {
    selectedWeekNumber.value = activeEnrollment.value.activeWeek
  },
)

function updateMax(lift: 'bench' | 'deadlift', event: Event) {
  trainingStore.setTrainingMax(lift, Number((event.target as HTMLInputElement).value))
}

function updateWorkoutTitle(workoutId: string, event: Event) {
  trainingStore.editWorkoutTemplate(selectedWeekNumber.value, workoutId, { title: (event.target as HTMLInputElement).value })
}

function updateWorkoutDuration(workoutId: string, event: Event) {
  trainingStore.editWorkoutTemplate(selectedWeekNumber.value, workoutId, { durationMinutes: Number((event.target as HTMLInputElement).value) })
}

function replaceExercise(workoutId: string, exerciseIndex: number, event: Event) {
  trainingStore.replaceWorkoutExercise(selectedWeekNumber.value, workoutId, exerciseIndex, (event.target as HTMLSelectElement).value)
}

function activateSelectedWeek() {
  trainingStore.setActiveWeek(selectedWeekNumber.value)
}

function startNewBlock() {
  trainingStore.startNewBlock(newBlockDate.value)
  selectedWeekNumber.value = 1
}
</script>

<template>
  <div class="mx-auto max-w-7xl">
    <header class="mb-8">
      <p class="eyebrow">{{ activeAthlete.displayName }} · Active week {{ activeEnrollment.activeWeek }}</p>
      <h1 class="mt-3 font-display text-5xl font-black uppercase tracking-[-0.06em] sm:text-7xl">{{ activeEnrollment.name }}</h1>
      <p class="mt-4 max-w-2xl text-sm leading-6 text-zinc-500">
        {{ activeEnrollment.program.durationWeeks === 1 ? 'Editable recurring weekly split.' : 'Editable fixed 16-week training block.' }}
      </p>
    </header>

    <section class="panel mb-8 grid gap-5 p-5" :class="strengthGoals.length ? 'lg:grid-cols-[1fr_1fr_1.5fr]' : 'lg:grid-cols-[1fr_1.5fr]'">
      <label v-for="goal in strengthGoals" :key="goal.lift" class="block">
        <span class="eyebrow">{{ goal.lift }} training max</span>
        <div class="mt-2 flex items-center gap-2">
          <input :value="goal.trainingMax" type="number" min="1" class="w-full rounded-xl border-line bg-ink text-chalk focus:border-acid focus:ring-acid" @change="updateMax(goal.lift, $event)" />
          <span class="text-xs font-bold text-zinc-600">LB</span>
        </div>
      </label>
      <div>
        <span class="eyebrow">{{ activeEnrollment.program.durationWeeks === 1 ? 'Restart split' : 'Start a new block' }}</span>
        <div class="mt-2 flex flex-col gap-2 sm:flex-row">
          <input v-model="newBlockDate" type="date" class="w-full rounded-xl border-line bg-ink text-chalk focus:border-acid focus:ring-acid" />
          <button class="shrink-0 rounded-xl bg-rust px-4 py-2 text-xs font-black uppercase tracking-wider text-ink" @click="startNewBlock">Start fresh</button>
        </div>
      </div>
    </section>

    <div class="mb-4 flex items-end justify-between">
      <div>
        <p class="eyebrow">Active schedule</p>
        <h2 class="mt-2 font-display text-4xl font-black uppercase tracking-tight">{{ activeWeek.phase }}</h2>
      </div>
      <button class="rounded-xl border border-line px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-500 hover:border-rust hover:text-rust" @click="trainingStore.resetActiveEnrollment">
        Reset {{ activeAthlete.displayName }}'s program
      </button>
    </div>

    <section class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <WorkoutCard v-for="workout in workouts" :key="workout.id" :workout="workout" :athlete-id="activeAthlete.id" :bodybuilding="isBodybuildingAthlete" @toggle="trainingStore.toggleWorkout" />
    </section>

    <section class="mt-12">
      <div class="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p class="eyebrow">Enrollment template</p>
          <h2 class="mt-2 font-display text-4xl font-black uppercase tracking-tight">
            {{ activeEnrollment.program.durationWeeks === 1 ? 'Recurring split' : `${activeEnrollment.program.durationWeeks}-week block` }}
          </h2>
          <p class="mt-3 text-sm leading-6 text-zinc-500">Edits are scoped to {{ activeAthlete.displayName }}'s enrollment.</p>
        </div>
        <button
          v-if="activeEnrollment.program.durationWeeks > 1"
          class="rounded-xl px-4 py-2 text-xs font-black uppercase tracking-wider"
          :class="selectedWeekNumber === activeEnrollment.activeWeek ? 'bg-line text-zinc-500' : 'bg-acid text-ink'"
          :disabled="selectedWeekNumber === activeEnrollment.activeWeek"
          @click="activateSelectedWeek"
        >
          {{ selectedWeekNumber === activeEnrollment.activeWeek ? 'Active week' : `Activate week ${selectedWeekNumber}` }}
        </button>
      </div>

      <div v-if="activeEnrollment.program.durationWeeks > 1" class="mb-5 flex gap-2 overflow-x-auto pb-2">
        <button
          v-for="week in activeEnrollment.program.weeks"
          :key="week.weekNumber"
          class="shrink-0 rounded-xl border px-3 py-2 text-xs font-bold uppercase tracking-wider"
          :class="selectedWeekNumber === week.weekNumber ? 'border-acid bg-acid text-ink' : 'border-line text-zinc-500'"
          @click="selectedWeekNumber = week.weekNumber"
        >
          Week {{ week.weekNumber }}
        </button>
      </div>

      <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <article v-for="workout in selectedWeek.workouts" :key="workout.id" class="panel p-4">
          <p class="eyebrow">{{ workout.dayLabel }} · {{ isBodybuildingAthlete ? getRabbitSplitCategory(workout.id)?.replace(/_/g, ' ') : workout.focus.replace('-', ' ') }}</p>
          <input :value="workout.title" class="mt-3 w-full rounded-xl border-line bg-ink text-sm font-semibold text-chalk focus:border-acid focus:ring-acid" @change="updateWorkoutTitle(workout.id, $event)" />
          <label class="mt-2 flex items-center gap-2">
            <span class="text-xs font-bold uppercase tracking-wider text-zinc-600">Minutes</span>
            <input :value="workout.durationMinutes" type="number" min="0" class="w-24 rounded-xl border-line bg-ink text-sm text-chalk focus:border-acid focus:ring-acid" @change="updateWorkoutDuration(workout.id, $event)" />
          </label>
          <div class="mt-4 space-y-2 border-t border-line pt-4">
            <p class="eyebrow">Exercise substitutions</p>
            <label v-for="(exercise, exerciseIndex) in workout.exercises" :key="`${exercise.exerciseId}-${exerciseIndex}`" class="block">
              <select :value="exercise.exerciseId" class="w-full rounded-xl border-line bg-ink text-xs text-chalk focus:border-acid focus:ring-acid" @change="replaceExercise(workout.id, exerciseIndex, $event)">
                <option v-for="option in athleteExerciseLibrary" :key="option.id" :value="option.id">{{ option.name }}</option>
              </select>
            </label>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
