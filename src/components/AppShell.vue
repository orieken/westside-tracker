<script setup lang="ts">
import { ArrowDownTrayIcon, ArrowTrendingUpIcon, Bars3Icon, ChartBarSquareIcon, ClipboardDocumentListIcon, Cog6ToothIcon, HeartIcon, ScaleIcon, Squares2X2Icon, XMarkIcon } from '@heroicons/vue/24/outline'
import { storeToRefs } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import AthleteSwitcher from '@/components/AthleteSwitcher.vue'
import { useTrainingStore } from '@/stores/training'

const mobileOpen = ref(false)
const route = useRoute()
const router = useRouter()
const trainingStore = useTrainingStore()
const { activeAthlete, isBodybuildingAthlete } = storeToRefs(trainingStore)

const navigation = computed(() => [
  { name: 'Dashboard', to: { name: 'dashboard', params: { athleteId: activeAthlete.value.id } }, icon: Squares2X2Icon },
  { name: 'Program', to: { name: 'program', params: { athleteId: activeAthlete.value.id } }, icon: ClipboardDocumentListIcon },
  { name: 'History + Trends', to: { name: 'history', params: { athleteId: activeAthlete.value.id } }, icon: ChartBarSquareIcon },
  { name: 'Weekly Coach', to: { name: 'weekly-coach', params: { athleteId: activeAthlete.value.id } }, icon: HeartIcon },
  { name: 'Conditioning', to: { name: 'conditioning', params: { athleteId: activeAthlete.value.id } }, icon: ArrowTrendingUpIcon, enabled: activeAthlete.value.capabilities.conditioningTracking },
  { name: 'Rehab', to: { name: 'rehab', params: { athleteId: activeAthlete.value.id } }, icon: HeartIcon, enabled: activeAthlete.value.capabilities.rehabTracking },
  { name: 'Pullups', to: { name: 'pullups', params: { athleteId: activeAthlete.value.id } }, icon: ChartBarSquareIcon, enabled: activeAthlete.value.capabilities.pullupTracking },
  { name: 'Nutrition', to: { name: 'nutrition', params: { athleteId: activeAthlete.value.id } }, icon: ScaleIcon, enabled: activeAthlete.value.capabilities.nutritionTracking },
  { name: 'Readiness + Review', to: { name: 'review', params: { athleteId: activeAthlete.value.id } }, icon: HeartIcon, enabled: activeAthlete.value.capabilities.threeWeekReviews },
  { name: 'Readiness', to: { name: 'rabbit-readiness', params: { athleteId: activeAthlete.value.id } }, icon: HeartIcon, enabled: isBodybuildingAthlete.value },
  { name: 'Metrics', to: { name: 'rabbit-metrics', params: { athleteId: activeAthlete.value.id } }, icon: ChartBarSquareIcon, enabled: isBodybuildingAthlete.value },
  { name: 'Exercise Library', to: { name: 'exercises', params: { athleteId: activeAthlete.value.id } }, icon: ChartBarSquareIcon },
  { name: 'Athlete Settings', to: { name: 'athlete-settings', params: { athleteId: activeAthlete.value.id } }, icon: Cog6ToothIcon },
  { name: 'Data Management', to: { name: 'data-management', params: { athleteId: activeAthlete.value.id } }, icon: ArrowDownTrayIcon },
].filter((item) => item.enabled !== false))

watch(
  () => route.params.athleteId,
  (athleteId) => {
    if (typeof athleteId !== 'string') return
    const exists = trainingStore.state.athletes.some((athlete) => athlete.id === athleteId)
    if (exists) trainingStore.switchAthlete(athleteId)
    else router.replace({ name: 'dashboard', params: { athleteId: activeAthlete.value.id } })
  },
  { immediate: true },
)
</script>

<template>
  <div class="min-h-screen">
    <aside class="fixed inset-y-0 left-0 z-40 hidden w-64 overflow-y-auto border-r border-line bg-ink/95 px-5 py-6 backdrop-blur lg:block">
      <div class="mb-7 flex items-center gap-3">
        <div class="grid size-10 place-items-center rounded-xl bg-acid font-display text-xl font-black text-ink">RW</div>
        <div>
          <p class="font-display text-xl font-black uppercase leading-none tracking-tight">Westside Tracker</p>
          <p class="eyebrow mt-1">Multi-athlete tracker</p>
        </div>
      </div>

      <AthleteSwitcher class="mb-7" />

      <nav class="space-y-2">
        <RouterLink
          v-for="item in navigation"
          :key="item.name"
          :to="item.to"
          class="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-zinc-500 transition hover:bg-panel hover:text-chalk"
          active-class="!bg-panel !text-acid shadow-acid"
        >
          <component :is="item.icon" class="size-5" />
          {{ item.name }}
        </RouterLink>
      </nav>

      <div class="mt-7 rounded-2xl border border-line bg-panel p-4">
        <p class="eyebrow">Combined refactor</p>
        <p class="mt-2 text-sm font-semibold text-chalk">{{ activeAthlete.displayName }} workspace</p>
        <p class="mt-1 text-xs leading-5 text-zinc-500">Programs, goals, and history are athlete-scoped.</p>
      </div>
    </aside>

    <header class="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-ink/90 px-4 backdrop-blur lg:hidden">
      <div class="flex items-center gap-2 font-display text-lg font-black uppercase">
        <span class="grid size-8 place-items-center rounded-lg bg-acid text-xs text-ink">RW</span>
        {{ activeAthlete.displayName }}
      </div>
      <button class="rounded-lg border border-line p-2 text-chalk" aria-label="Toggle navigation" @click="mobileOpen = !mobileOpen">
        <XMarkIcon v-if="mobileOpen" class="size-5" />
        <Bars3Icon v-else class="size-5" />
      </button>
    </header>

    <nav v-if="mobileOpen" class="fixed inset-x-4 top-20 z-50 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-line bg-panel p-3 shadow-2xl lg:hidden">
      <AthleteSwitcher class="mb-3" />
      <RouterLink
        v-for="item in navigation"
        :key="item.name"
        :to="item.to"
        class="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-zinc-400"
        active-class="bg-ink text-acid"
        @click="mobileOpen = false"
      >
        <component :is="item.icon" class="size-5" />
        {{ item.name }}
      </RouterLink>
    </nav>

    <main class="px-4 py-6 sm:px-6 lg:ml-64 lg:px-10 lg:py-10">
      <RouterView />
    </main>
  </div>
</template>
