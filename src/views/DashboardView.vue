<script setup lang="ts">
import { ArrowRightIcon, BoltIcon, ClockIcon, FireIcon } from '@heroicons/vue/24/outline'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import GoalCard from '@/components/GoalCard.vue'
import WorkoutCard from '@/components/WorkoutCard.vue'
import { calculateConditioningCompliance } from '@/services/conditioning'
import { calculateAverageBodyweight } from '@/services/nutrition'
import { getPullupProgress } from '@/services/pullups'
import { calculateRabbitAdherence, calculateRabbitWeeklySets, getRabbitMeasurementTrend } from '@/services/rabbit'
import { calculateRightSideRatio } from '@/services/rehab'
import { useTrainingStore } from '@/stores/training'

const trainingStore = useTrainingStore()
const { activeAthlete, activeEnrollment, isBodybuildingAthlete, athleteGoals, strengthGoals, completedWorkouts, totalMinutes, nextWorkout, workouts, athleteWorkoutLogs, athleteConditioningLogs, athleteRehabLogs, athletePullupLogs, athleteNutritionLogs, athleteRabbitMeasurementLogs } = storeToRefs(trainingStore)
const bikeCompliance = computed(() => calculateConditioningCompliance(athleteConditioningLogs.value, activeEnrollment.value.activeWeek, 'bike'))
const bodyweight = computed(() => calculateAverageBodyweight(athleteNutritionLogs.value))
const pullups = computed(() => getPullupProgress(athletePullupLogs.value))
const latestRehab = computed(() => {
  const logs = athleteRehabLogs.value.slice().sort((a, b) => a.date.localeCompare(b.date))
  return logs[logs.length - 1]
})
const rabbitAdherence = computed(() => calculateRabbitAdherence(athleteWorkoutLogs.value))
const rabbitConditioningSessions = computed(() => athleteConditioningLogs.value.length)
const rabbitWeeklySets = computed(() => calculateRabbitWeeklySets(athleteWorkoutLogs.value))
const rabbitHipTrend = computed(() => getRabbitMeasurementTrend(athleteRabbitMeasurementLogs.value, 'hipGluteInches'))
</script>

<template>
  <div class="mx-auto max-w-7xl">
    <header class="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p class="eyebrow">{{ activeEnrollment.name }} · Week {{ activeEnrollment.activeWeek }}</p>
        <h1 class="mt-3 max-w-3xl font-display text-5xl font-black uppercase leading-[0.9] tracking-[-0.06em] text-chalk sm:text-7xl">
          {{ activeAthlete.displayName }}'s<br /><span class="text-acid">training room.</span>
        </h1>
      </div>
      <RouterLink :to="{ name: 'program', params: { athleteId: activeAthlete.id } }" class="inline-flex items-center gap-2 text-sm font-bold text-acid">
        Open program <ArrowRightIcon class="size-4" />
      </RouterLink>
    </header>

    <section v-if="strengthGoals.length" class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <GoalCard v-for="goal in strengthGoals" :key="goal.lift" :goal="goal" />
      <article class="panel p-5">
        <ClockIcon class="size-5 text-rust" />
        <p class="metric-number mt-7">{{ totalMinutes }}</p>
        <p class="eyebrow mt-2">Minutes trained</p>
      </article>
      <article class="panel p-5">
        <BoltIcon class="size-5 text-rust" />
        <p class="metric-number mt-7">{{ completedWorkouts }}<span class="text-xl text-zinc-600">/{{ workouts.length }}</span></p>
        <p class="eyebrow mt-2">Sessions complete</p>
      </article>
    </section>

    <section v-if="!isBodybuildingAthlete" class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <RouterLink :to="{ name: 'conditioning', params: { athleteId: activeAthlete.id } }" class="panel p-5 transition hover:border-acid"><p class="metric-number">{{ bikeCompliance }}%</p><p class="eyebrow mt-2">Bike compliance</p></RouterLink>
      <RouterLink :to="{ name: 'pullups', params: { athleteId: activeAthlete.id } }" class="panel p-5 transition hover:border-acid"><p class="metric-number">{{ pullups.latest }}</p><p class="eyebrow mt-2">Latest strict pullups</p></RouterLink>
      <RouterLink :to="{ name: 'nutrition', params: { athleteId: activeAthlete.id } }" class="panel p-5 transition hover:border-acid"><p class="metric-number">{{ bodyweight ?? '—' }}</p><p class="eyebrow mt-2">Average bodyweight</p></RouterLink>
      <RouterLink :to="{ name: 'rehab', params: { athleteId: activeAthlete.id } }" class="panel p-5 transition hover:border-acid"><p class="metric-number">{{ latestRehab ? `${calculateRightSideRatio(latestRehab.calfRaiseReps)}%` : '—' }}</p><p class="eyebrow mt-2">Right calf ratio</p></RouterLink>
    </section>

    <section v-else class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <article v-for="goal in athleteGoals" :key="goal.id" class="panel p-5">
        <p class="eyebrow">{{ goal.category.replace('_', ' ') }}</p>
        <p class="mt-4 font-display text-3xl font-black uppercase tracking-tight text-chalk">{{ goal.name }}</p>
      </article>
      <article class="panel p-5">
        <BoltIcon class="size-5 text-acid" />
        <p class="metric-number mt-7">{{ completedWorkouts }}<span class="text-xl text-zinc-600">/{{ workouts.length }}</span></p>
        <p class="eyebrow mt-2">Split sessions complete</p>
      </article>
    </section>

    <section v-if="isBodybuildingAthlete" class="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <article class="panel p-5"><p class="metric-number">{{ rabbitAdherence.completedRequired }}<span class="text-xl text-zinc-600">/4</span></p><p class="eyebrow mt-2">Core split sessions</p></article>
      <RouterLink :to="{ name: 'rabbit-metrics', params: { athleteId: activeAthlete.id } }" class="panel p-5 transition hover:border-acid"><p class="metric-number">{{ rabbitWeeklySets.glutes }}</p><p class="eyebrow mt-2">Glute sets · target 30–40</p></RouterLink>
      <RouterLink :to="{ name: 'conditioning', params: { athleteId: activeAthlete.id } }" class="panel p-5 transition hover:border-acid"><p class="metric-number">{{ rabbitConditioningSessions }}</p><p class="eyebrow mt-2">Optional conditioning</p></RouterLink>
      <RouterLink :to="{ name: 'rabbit-metrics', params: { athleteId: activeAthlete.id } }" class="panel p-5 transition hover:border-acid"><p class="metric-number">{{ rabbitHipTrend.latest ?? '—' }}</p><p class="eyebrow mt-2">Hip / glute inches</p></RouterLink>
    </section>

    <section class="mt-8 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
      <div>
        <div class="mb-4">
          <p class="eyebrow">Up next</p>
          <h2 class="mt-2 font-display text-3xl font-black uppercase tracking-tight">Next assignment</h2>
        </div>
        <WorkoutCard v-if="nextWorkout" :workout="nextWorkout" :athlete-id="activeAthlete.id" :bodybuilding="isBodybuildingAthlete" @toggle="trainingStore.toggleWorkout" />
        <div v-else class="panel p-8 text-zinc-400">Current week complete.</div>
      </div>

      <aside class="panel relative overflow-hidden border-acid/30 p-6 shadow-acid">
        <FireIcon class="absolute -bottom-10 -right-10 size-44 text-acid/5" />
        <p class="eyebrow text-acid">Athlete-specific coach</p>
        <h2 class="mt-4 font-display text-3xl font-black uppercase tracking-tight">
          {{ isBodybuildingAthlete ? 'Build glutes and legs. Stay recovered.' : 'V2 outcomes, one weekly decision.' }}
        </h2>
        <p class="mt-4 text-sm leading-6 text-zinc-500">
          Recommendations only use {{ activeAthlete.displayName }}'s goals, program, logs, and enabled tracking features.
        </p>
        <RouterLink v-if="isBodybuildingAthlete" :to="{ name: 'rabbit-readiness', params: { athleteId: activeAthlete.id } }" class="mt-5 inline-flex text-sm font-bold text-acid">Open readiness →</RouterLink>
      </aside>
    </section>

    <section v-if="athleteWorkoutLogs.length" class="mt-10">
      <div class="flex items-end justify-between gap-4"><div><p class="eyebrow">Private workout history</p><h2 class="mt-2 font-display text-3xl font-black uppercase tracking-tight">Recent logs</h2></div><RouterLink :to="{ name: 'history', params: { athleteId: activeAthlete.id } }" class="text-sm font-bold text-acid">All history + trends →</RouterLink></div>
      <div class="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <RouterLink
          v-for="log in athleteWorkoutLogs.slice(-6).reverse()"
          :key="log.id"
          :to="{ name: 'workout', params: { athleteId: activeAthlete.id, workoutId: log.workoutDayId } }"
          class="panel p-4 transition hover:border-acid"
        >
          <p class="eyebrow">{{ log.date }} · Week {{ log.resolvedWeek }}</p>
          <p class="mt-2 font-display text-xl font-black uppercase">{{ log.titleSnapshot }}</p>
          <p class="mt-3 text-xs font-bold uppercase tracking-wider" :class="log.completed ? 'text-acid' : 'text-zinc-600'">{{ log.completed ? 'Complete' : 'In progress' }}</p>
        </RouterLink>
      </div>
    </section>
  </div>
</template>
