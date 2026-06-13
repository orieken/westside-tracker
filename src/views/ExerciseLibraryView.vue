<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'

import { useTrainingStore } from '@/stores/training'
import type { Exercise, ExerciseCategory, MuscleGroup } from '@/types/training'

const store = useTrainingStore()
const { activeAthlete, athleteExerciseLibrary, state } = storeToRefs(store)
const search = ref('')
const category = ref<'all' | ExerciseCategory>('all')
const categories: Array<'all' | ExerciseCategory> = ['all', 'bench', 'deadlift', 'accessory', 'conditioning', 'recovery']
const muscleGroups: MuscleGroup[] = ['chest', 'triceps', 'back', 'lats', 'shoulders', 'biceps', 'posterior-chain', 'hamstrings', 'quads', 'core', 'glutes', 'full-body']
const emptyForm = (): Omit<Exercise, 'id'> => ({ name: '', category: 'accessory', muscleGroups: ['glutes'], description: '', cues: [] })
const form = reactive({ ...emptyForm(), cuesText: '' })
const editingId = ref('')
const message = ref('')
const customIds = computed(() => new Set(state.value.customExercises.filter((exercise) => exercise.athleteId === activeAthlete.value.id).map((exercise) => exercise.id)))

const filteredExercises = computed(() =>
  athleteExerciseLibrary.value.filter((exercise) => {
    const matchesCategory = category.value === 'all' || exercise.category === category.value
    const query = search.value.toLowerCase()
    const matchesSearch = exercise.name.toLowerCase().includes(query) || exercise.description.toLowerCase().includes(query)
    return matchesCategory && matchesSearch
  }),
)

function resetForm() {
  Object.assign(form, emptyForm(), { cuesText: '' })
  editingId.value = ''
}

function saveExercise() {
  if (!form.name.trim()) return
  const payload: Omit<Exercise, 'id'> = { name: form.name.trim(), category: form.category, muscleGroups: [...form.muscleGroups], description: form.description.trim(), cues: form.cuesText.split(',').map((cue) => cue.trim()).filter(Boolean) }
  if (editingId.value) store.updateCustomExercise(editingId.value, payload)
  else store.addCustomExercise(payload)
  message.value = editingId.value ? 'Custom exercise updated.' : 'Custom exercise added.'
  resetForm()
}

function editExercise(exercise: Exercise) {
  editingId.value = exercise.id
  Object.assign(form, { name: exercise.name, category: exercise.category, muscleGroups: [...exercise.muscleGroups], description: exercise.description, cues: [...exercise.cues], cuesText: exercise.cues.join(', ') })
}

function removeExercise(exerciseId: string) {
  message.value = store.deleteCustomExercise(exerciseId) ? 'Custom exercise deleted.' : 'This exercise is used in the active program. Swap it out before deleting it.'
}
</script>

<template>
  <div class="mx-auto max-w-7xl">
    <header class="mb-8">
      <p class="eyebrow">Movement catalog</p>
      <h1 class="mt-3 font-display text-5xl font-black uppercase tracking-[-0.06em] sm:text-7xl">Exercise library</h1>
    </header>

    <form class="panel mb-6 grid gap-4 p-5 md:grid-cols-2" @submit.prevent="saveExercise">
      <div class="md:col-span-2"><p class="eyebrow">{{ editingId ? 'Edit private movement' : 'Create private movement' }}</p><h2 class="mt-2 font-display text-3xl font-black uppercase">{{ activeAthlete.displayName }} custom exercise</h2></div>
      <label class="eyebrow">Name<input v-model="form.name" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
      <label class="eyebrow">Category<select v-model="form.category" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk"><option v-for="item in categories.slice(1)" :key="item" :value="item">{{ item }}</option></select></label>
      <label class="eyebrow">Primary muscle group<select v-model="form.muscleGroups[0]" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk"><option v-for="muscle in muscleGroups" :key="muscle" :value="muscle">{{ muscle }}</option></select></label>
      <label class="eyebrow">Cues · comma separated<input v-model="form.cuesText" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
      <label class="eyebrow md:col-span-2">Description<textarea v-model="form.description" rows="2" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
      <div class="flex gap-3 md:col-span-2"><button class="rounded-xl bg-acid px-4 py-3 font-bold text-ink">{{ editingId ? 'Update exercise' : 'Add exercise' }}</button><button v-if="editingId" type="button" class="rounded-xl border border-line px-4 py-3 font-bold text-zinc-400" @click="resetForm">Cancel</button></div>
      <p v-if="message" class="text-sm text-zinc-400 md:col-span-2">{{ message }}</p>
    </form>

    <section class="panel mb-6 flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
      <input
        v-model="search"
        type="search"
        placeholder="Search movements..."
        class="w-full rounded-xl border-line bg-ink text-sm text-chalk placeholder:text-zinc-700 focus:border-acid focus:ring-acid sm:max-w-xs"
      />
      <div class="flex gap-2 overflow-x-auto pb-1 sm:pb-0">
        <button
          v-for="item in categories"
          :key="item"
          class="shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition"
          :class="category === item ? 'border-acid bg-acid text-ink' : 'border-line text-zinc-500 hover:text-chalk'"
          @click="category = item"
        >
          {{ item }}
        </button>
      </div>
    </section>

    <section class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <article v-for="exercise in filteredExercises" :key="exercise.id" class="panel p-5">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="eyebrow">{{ exercise.category }}</p>
            <h2 class="mt-2 font-display text-2xl font-black uppercase tracking-tight">{{ exercise.name }}</h2>
          </div>
          <span class="rounded-full border border-line px-2 py-1 text-[0.6rem] font-bold uppercase tracking-wider text-zinc-500">{{ exercise.muscleGroups[0] }}</span>
        </div>
        <p class="mt-4 text-sm leading-6 text-zinc-500">{{ exercise.description }}</p>
        <div class="mt-5 border-t border-line pt-4">
          <p class="eyebrow">Key cues</p>
          <div class="mt-3 flex flex-wrap gap-2">
            <span v-for="cue in exercise.cues" :key="cue" class="rounded-lg bg-ink px-2.5 py-1.5 text-xs text-zinc-400">{{ cue }}</span>
          </div>
        </div>
        <div v-if="customIds.has(exercise.id)" class="mt-4 flex gap-3 border-t border-line pt-4"><button class="text-xs font-bold uppercase tracking-wider text-acid" @click="editExercise(exercise)">Edit</button><button class="text-xs font-bold uppercase tracking-wider text-rust" @click="removeExercise(exercise.id)">Delete</button></div>
      </article>
    </section>

    <p v-if="filteredExercises.length === 0" class="panel p-8 text-center text-sm text-zinc-500">No movements match that filter.</p>
  </div>
</template>
