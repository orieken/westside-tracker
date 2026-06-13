<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'

import { useTrainingStore } from '@/stores/training'

const trainingStore = useTrainingStore()
const { state, activeAthlete } = storeToRefs(trainingStore)
const route = useRoute()
const router = useRouter()

function switchAthlete(event: Event) {
  const athleteId = (event.target as HTMLSelectElement).value
  trainingStore.switchAthlete(athleteId)
  const destination = route.name === 'program' ? 'program' : route.name === 'exercises' ? 'exercises' : 'dashboard'
  router.push({ name: destination, params: { athleteId } })
}
</script>

<template>
  <label class="block">
    <span class="eyebrow">Active athlete</span>
    <select
      :value="activeAthlete.id"
      class="mt-2 w-full rounded-xl border-line bg-ink text-sm font-semibold text-chalk focus:border-acid focus:ring-acid"
      aria-label="Active athlete"
      @change="switchAthlete"
    >
      <option v-for="athlete in state.athletes" :key="athlete.id" :value="athlete.id">{{ athlete.displayName }}</option>
    </select>
  </label>
</template>
