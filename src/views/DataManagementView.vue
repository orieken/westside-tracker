<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'

import { exportAthletePackage, exportCompleteBackup, importPayload, parseImport, previewImport } from '@/services/dataManagement'
import { FastApiTrainingClient } from '@/services/api'
import { firebaseConfigured, firebaseUser, firebaseUserLabel, getFirebaseIdToken, signInWithGoogle, signOutFirebase } from '@/services/firebaseAuth'
import { loadIntegrationSettings, saveIntegrationSettings, TrainingSyncService, type SyncResult } from '@/services/integrations'
import { useTrainingStore } from '@/stores/training'
import type { AthletePackage, CompleteBackup } from '@/types/training'

const store = useTrainingStore()
const { activeAthlete, state } = storeToRefs(store)
const importText = ref('')
const error = ref('')
const parsed = ref<CompleteBackup | AthletePackage>()
const collisionMode = ref<'replace' | 'copy'>('copy')
const preview = computed(() => parsed.value ? previewImport(parsed.value, state.value) : undefined)
const integration = reactive(loadIntegrationSettings())
const syncResult = ref<SyncResult>()
const syncing = ref(false)
const pullConfirmation = ref('')
const authError = ref('')

function syncService() {
  saveIntegrationSettings(integration)
  return new TrainingSyncService(new FastApiTrainingClient(integration.apiBaseUrl.trim().replace(/\/+$/, ''), getFirebaseIdToken))
}
async function signIn() {
  authError.value = ''
  try { await signInWithGoogle() } catch (caught) { authError.value = caught instanceof Error ? caught.message : 'Firebase sign-in failed.' }
}
async function signOut() {
  authError.value = ''
  try { await signOutFirebase() } catch (caught) { authError.value = caught instanceof Error ? caught.message : 'Firebase sign-out failed.' }
}
async function checkConnection() {
  syncing.value = true
  syncResult.value = await syncService().checkConnection()
  syncing.value = false
}
async function pushToApi() {
  syncing.value = true
  syncResult.value = await syncService().push(state.value)
  syncing.value = false
}
async function pullFromApi() {
  if (pullConfirmation.value !== 'REPLACE') return
  syncing.value = true
  const pulled = await syncService().pull()
  syncResult.value = pulled.result
  if (pulled.state) store.replaceState(pulled.state)
  pullConfirmation.value = ''
  syncing.value = false
}

function download(filename: string, payload: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}
function readFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => { importText.value = String(reader.result ?? ''); validate() }
  reader.readAsText(file)
}
function validate() {
  error.value = ''
  parsed.value = undefined
  try { parsed.value = parseImport(importText.value) } catch (caught) { error.value = caught instanceof Error ? caught.message : 'Import validation failed.' }
}
function applyImport() {
  if (!parsed.value) return
  try { store.replaceState(importPayload(state.value, parsed.value, collisionMode.value)); parsed.value = undefined; importText.value = '' } catch (caught) { error.value = caught instanceof Error ? caught.message : 'Import failed.' }
}
</script>

<template>
  <div class="mx-auto max-w-6xl"><p class="eyebrow">Portable, validated JSON</p><h1 class="mt-3 font-display text-5xl font-black uppercase tracking-tight">Data management</h1>
    <section class="mt-7 grid gap-5 md:grid-cols-2"><article class="panel p-6"><p class="eyebrow">Complete backup</p><h2 class="mt-3 font-display text-3xl font-black uppercase">Every athlete + record</h2><button class="mt-6 rounded-xl bg-acid px-4 py-3 font-bold text-ink" @click="download(`rieken-westside-backup-${new Date().toISOString().slice(0, 10)}.json`, exportCompleteBackup(state))">Download complete backup</button></article><article class="panel p-6"><p class="eyebrow">Athlete package</p><h2 class="mt-3 font-display text-3xl font-black uppercase">{{ activeAthlete.displayName }} only</h2><button class="mt-6 rounded-xl border border-acid px-4 py-3 font-bold text-acid" @click="download(`${activeAthlete.id}-athlete-package.json`, exportAthletePackage(state, activeAthlete.id))">Download athlete package</button></article></section>
    <section class="panel mt-7 p-6"><p class="eyebrow">Validated import</p><h2 class="mt-3 font-display text-3xl font-black uppercase">Preview before replacing data</h2><input type="file" accept="application/json,.json" class="mt-5 block w-full text-sm text-zinc-400" @change="readFile" /><textarea v-model="importText" rows="8" placeholder="Or paste backup JSON here…" class="mt-4 w-full rounded-xl border-line bg-ink font-mono text-xs text-chalk" /><button class="mt-3 rounded-xl border border-line px-4 py-3 font-bold text-chalk" @click="validate">Validate import</button><p v-if="error" class="mt-4 text-sm text-rust">{{ error }}</p>
      <div v-if="preview" class="mt-5 rounded-xl border border-acid/30 bg-acid/5 p-5"><p class="eyebrow text-acid">Valid {{ preview.kind }}</p><p class="mt-2 text-sm text-zinc-300">{{ preview.athleteNames.join(', ') }} · {{ preview.recordCount }} records</p><p v-if="preview.collisionAthleteIds.length" class="mt-2 text-sm text-rust">ID collisions: {{ preview.collisionAthleteIds.join(', ') }}</p><label v-if="parsed?.kind === 'athlete-package' && preview.collisionAthleteIds.length" class="eyebrow mt-4 block">Collision behavior<select v-model="collisionMode" class="mt-2 w-full max-w-xs rounded-xl border-line bg-ink text-chalk"><option value="copy">Create copy</option><option value="replace">Replace existing athlete</option></select></label><button class="mt-5 rounded-xl bg-rust px-4 py-3 font-bold text-ink" @click="applyImport">Apply validated import</button></div>
    </section>
    <section class="panel mt-7 p-6">
      <p class="eyebrow">FastAPI + Firestore</p><h2 class="mt-3 font-display text-3xl font-black uppercase">Private cloud sync</h2><p class="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">LocalStorage remains the offline source. Firebase Authentication scopes every Firestore state document to its signed-in user.</p>
      <div class="mt-5 rounded-xl border border-line bg-ink/60 p-5">
        <p class="eyebrow">Firebase account</p>
        <p v-if="!firebaseConfigured" class="mt-2 text-sm text-rust">Firebase frontend variables are not configured yet.</p>
        <div v-else-if="firebaseUser" class="mt-3 flex flex-wrap items-center gap-3"><span class="text-sm text-chalk">Signed in as {{ firebaseUserLabel }}</span><button class="rounded-xl border border-line px-4 py-2 text-sm font-bold text-chalk" @click="signOut">Sign out</button></div>
        <button v-else class="mt-3 rounded-xl bg-acid px-4 py-3 font-bold text-ink" @click="signIn">Sign in with Google</button>
        <p v-if="authError" class="mt-3 text-sm text-rust">{{ authError }}</p>
      </div>
      <label class="eyebrow mt-5 block">API base URL<input v-model="integration.apiBaseUrl" class="mt-2 w-full rounded-xl border-line bg-ink text-chalk" /></label>
      <div class="mt-4 flex flex-wrap gap-3"><button :disabled="syncing" class="rounded-xl border border-line px-4 py-3 font-bold text-chalk disabled:opacity-30" @click="checkConnection">Check connection</button><button :disabled="syncing || !firebaseUser" class="rounded-xl bg-acid px-4 py-3 font-bold text-ink disabled:opacity-30" @click="pushToApi">Push local data</button></div>
      <div class="mt-6 rounded-xl border border-rust/30 bg-rust/5 p-5"><p class="eyebrow text-rust">Guarded remote pull</p><p class="mt-2 text-sm text-zinc-400">Pulling replaces the complete local state only after the remote response passes validation.</p><label class="eyebrow mt-4 block">Type REPLACE to confirm<input v-model="pullConfirmation" class="mt-2 w-full max-w-xs rounded-xl border-rust/40 bg-ink text-chalk" /></label><button :disabled="syncing || !firebaseUser || pullConfirmation !== 'REPLACE'" class="mt-3 rounded-xl bg-rust px-4 py-3 font-bold text-ink disabled:opacity-30" @click="pullFromApi">Pull and replace local data</button></div>
      <p v-if="syncResult" class="mt-4 rounded-xl border p-4 text-sm" :class="syncResult.success ? 'border-acid/30 text-acid' : 'border-rust/40 text-rust'">{{ syncResult.message }}<span v-if="syncResult.syncedAt"> · {{ syncResult.syncedAt.slice(0, 19).replace('T', ' ') }}</span></p>
    </section>
  </div>
</template>
