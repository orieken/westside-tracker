<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

import { athleteRecordCount } from '@/services/dataManagement'
import { useTrainingStore } from '@/stores/training'
import type { AthleteProfile } from '@/types/training'

const store = useTrainingStore()
const router = useRouter()
const { activeAthlete, state } = storeToRefs(store)
const snapshot = (athlete: AthleteProfile): AthleteProfile => ({
  ...athlete,
  capabilities: { ...athlete.capabilities },
  preferences: { ...athlete.preferences },
})
const form = reactive(snapshot(activeAthlete.value))
const deleteConfirmation = reactive({ value: '' })
const createForm = reactive({ displayName: '', age: 30, height: '', sex: 'unspecified' as NonNullable<AthleteProfile['sex']>, starter: 'bodybuilding' as 'bodybuilding' | 'powerbuilding', startedAt: new Date().toISOString().slice(0, 10) })
const recordCount = computed(() => athleteRecordCount(state.value, activeAthlete.value.id))
const canDelete = computed(() => state.value.athletes.length > 1 && deleteConfirmation.value === activeAthlete.value.displayName)

watch(() => activeAthlete.value.id, () => Object.assign(form, snapshot(activeAthlete.value)))
function save() { store.updateActiveAthlete(snapshot(form)) }
function removeAthlete() {
  if (!canDelete.value) return
  store.deleteAthlete(activeAthlete.value.id)
  router.push({ name: 'dashboard', params: { athleteId: store.activeAthlete.id } })
}
function createAthlete() {
  if (!createForm.displayName.trim()) return
  const athleteId = store.createAthlete({ ...createForm })
  router.push({ name: 'dashboard', params: { athleteId } })
}
function activateAthlete(athleteId: string) {
  store.switchAthlete(athleteId)
  router.push({ name: 'athlete-settings', params: { athleteId } })
}
</script>

<template>
  <div class="mx-auto max-w-6xl">
    <p class="eyebrow">{{ activeAthlete.displayName }} · Athlete management</p><h1 class="mt-3 font-display text-5xl font-black uppercase tracking-tight">Settings</h1>
    <section class="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <article v-for="athlete in state.athletes" :key="athlete.id" class="panel p-5" :class="athlete.id === activeAthlete.id ? 'border-acid/50' : ''">
        <p class="eyebrow">{{ athlete.id === activeAthlete.id ? 'Active athlete' : 'Athlete profile' }}</p>
        <h2 class="mt-3 font-display text-3xl font-black uppercase">{{ athlete.displayName }}</h2>
        <p class="mt-2 text-sm text-zinc-500">Age {{ athlete.age }} · {{ state.programEnrollments.find((enrollment) => enrollment.athleteId === athlete.id)?.name }}</p>
        <button v-if="athlete.id !== activeAthlete.id" class="mt-4 text-sm font-bold text-acid" @click="activateAthlete(athlete.id)">Manage athlete →</button>
      </article>
    </section>
    <form class="panel mt-8 grid gap-5 p-6 md:grid-cols-2" @submit.prevent="createAthlete">
      <div class="md:col-span-2"><p class="eyebrow">New athlete</p><h2 class="mt-2 font-display text-3xl font-black uppercase">Create a private workspace</h2><p class="mt-2 text-sm text-zinc-500">The starter program is cloned into a separate enrollment and can be customized without affecting anyone else.</p></div>
      <label class="eyebrow">Display name<input v-model="createForm.displayName" required class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
      <label class="eyebrow">Age<input v-model.number="createForm.age" type="number" min="1" required class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
      <label class="eyebrow">Height<input v-model="createForm.height" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
      <label class="eyebrow">Sex<select v-model="createForm.sex" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk"><option value="unspecified">Unspecified</option><option value="female">Female</option><option value="male">Male</option><option value="other">Other</option></select></label>
      <label class="eyebrow">Starter workspace<select v-model="createForm.starter" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk"><option value="bodybuilding">Glute + leg bodybuilding</option><option value="powerbuilding">V2 powerbuilding</option></select></label>
      <label class="eyebrow">Program start date<input v-model="createForm.startedAt" type="date" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
      <button class="rounded-xl bg-rust px-4 py-3 font-bold text-ink md:col-span-2">Create athlete workspace</button>
    </form>
    <form class="panel mt-7 grid gap-5 p-6 md:grid-cols-2" @submit.prevent="save">
      <label class="eyebrow">Display name<input v-model="form.displayName" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
      <label class="eyebrow">Age<input v-model.number="form.age" type="number" min="1" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
      <label class="eyebrow">Height<input v-model="form.height" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
      <label class="eyebrow">Units<select v-model="form.preferences.units" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk"><option value="imperial">Imperial</option><option value="metric">Metric</option></select></label>
      <section class="md:col-span-2"><p class="eyebrow">Capabilities</p><div class="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><label v-for="(_, key) in form.capabilities" :key="key" class="panel flex items-center gap-3 p-3 text-sm font-bold capitalize"><input v-model="form.capabilities[key]" type="checkbox" class="rounded border-line bg-ink text-acid" />{{ String(key).replace(/([A-Z])/g, ' $1') }}</label></div></section>
      <label class="flex items-center gap-3 text-sm font-bold md:col-span-2"><input v-model="form.preferences.bodyweightTrackingEnabled" type="checkbox" class="rounded border-line bg-ink text-acid" /> Enable bodyweight tracking</label>
      <button class="rounded-xl bg-acid px-4 py-3 font-bold text-ink md:col-span-2">Save athlete settings</button>
    </form>
    <section class="mt-8 rounded-2xl border border-rust/40 bg-rust/5 p-6"><p class="eyebrow text-rust">Danger zone</p><h2 class="mt-3 font-display text-3xl font-black uppercase">Delete {{ activeAthlete.displayName }}</h2><p class="mt-3 text-sm text-zinc-400">This removes {{ recordCount }} athlete-scoped records and associated private program data. Export the athlete first if you may need it later.</p><label class="eyebrow mt-5 block">Type {{ activeAthlete.displayName }} to confirm<input v-model="deleteConfirmation.value" class="mt-2 w-full max-w-sm rounded-xl border-rust/40 bg-ink text-chalk" /></label><button :disabled="!canDelete" class="mt-4 rounded-xl bg-rust px-4 py-3 font-bold text-ink disabled:opacity-30" @click="removeAthlete">Delete athlete and records</button></section>
  </div>
</template>
